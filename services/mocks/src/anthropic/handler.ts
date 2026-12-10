import { randomUUID } from 'node:crypto';
import type { ServerResponse } from 'node:http';
import { z } from 'zod';
import { parseJson, sendJson, type MockHandler, type MockRequest } from '../shared/http.ts';
import { state } from '../state.ts';
import { setTimeout as sleep } from 'node:timers/promises';
import {
  type AnsweredScenario,
  AnthropicScenario,
  errorByScenario,
  SCENARIO_HEADER,
  textForScenario,
  TIMEOUT_DELAY_MS
} from './scenarios.ts';

const MESSAGES_PATH = '/anthropic/v1/messages';
const CHARS_PER_TOKEN = 4;
const STREAM_CHUNK_WORDS = 4;

const messagesRequestSchema = z.looseObject({
  model: z.string().min(1),
  max_tokens: z.number().int().positive(),
  messages: z.array(z.unknown()).min(1),
  system: z.unknown().optional(),
  tools: z.unknown().optional(),
  stream: z.boolean().optional(),
  output_config: z.looseObject({ format: z.unknown().optional() }).optional()
});

type MessagesRequest = z.infer<typeof messagesRequestSchema>;

const sendAnthropicError = (
  response: ServerResponse,
  status: number,
  type: string,
  message: string,
  headers: Record<string, string> = {}
) =>
  sendJson(
    response,
    status,
    { type: 'error', error: { type, message }, request_id: `req_${randomUUID()}` },
    headers
  );

const estimateTokens = (value: unknown) =>
  Math.max(1, Math.ceil(JSON.stringify(value ?? '').length / CHARS_PER_TOKEN));

const FOLLOW_UP_FIELD = 'isPossibleAlarm';

const COMPARISON_FIELD = 'additionalAiHypotheses';

const defaultScenario = (body: MessagesRequest) => {
  const format = body.output_config?.format;

  if (!format) return AnthropicScenario.FollowUpQuestion;

  if (JSON.stringify(format).includes(COMPARISON_FIELD))
    return AnthropicScenario.DoctorAiComparison;

  return JSON.stringify(format).includes(FOLLOW_UP_FIELD)
    ? AnthropicScenario.StructuredFollowUp
    : AnthropicScenario.ClinicalSummary;
};

const pickScenario = (request: MockRequest, body: MessagesRequest) => {
  const requested = request.headers[SCENARIO_HEADER];
  const fromHeader = Object.values(AnthropicScenario).find((scenario) => scenario === requested);

  if (fromHeader) return fromHeader;

  if (state.anthropicScenario) return state.anthropicScenario;

  return defaultScenario(body);
};

const answerAs = (scenario: AnthropicScenario): AnsweredScenario | null =>
  scenario === AnthropicScenario.Overloaded ||
  scenario === AnthropicScenario.RateLimited ||
  scenario === AnthropicScenario.Timeout
    ? null
    : scenario;

const hasCredentials = (request: MockRequest) =>
  Boolean(request.headers['x-api-key'] || request.headers.authorization);

const buildUsage = (body: MessagesRequest, text: string) => ({
  input_tokens: estimateTokens([body.system, body.tools, body.messages]),
  output_tokens: estimateTokens(text),
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
  service_tier: 'standard'
});

const buildMessage = (body: MessagesRequest, text: string) => ({
  id: `msg_mock_${randomUUID().replaceAll('-', '')}`,
  type: 'message',
  role: 'assistant',
  model: body.model,
  content: [{ type: 'text', text }],
  stop_reason: 'end_turn',
  stop_sequence: null,
  stop_details: null,
  usage: buildUsage(body, text)
});

const writeEvent = (response: ServerResponse, type: string, data: object) =>
  response.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);

const splitIntoChunks = (text: string) => {
  const words = text.split(/(?<= )/);

  return Array.from({ length: Math.ceil(words.length / STREAM_CHUNK_WORDS) }, (_, index) =>
    words.slice(index * STREAM_CHUNK_WORDS, (index + 1) * STREAM_CHUNK_WORDS).join('')
  );
};

const streamMessage = (response: ServerResponse, message: ReturnType<typeof buildMessage>) => {
  response.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive'
  });

  const text = message.content[0]!.text;

  writeEvent(response, 'message_start', {
    message: {
      ...message,
      content: [],
      stop_reason: null,
      usage: { ...message.usage, output_tokens: 1 }
    }
  });
  writeEvent(response, 'content_block_start', {
    index: 0,
    content_block: { type: 'text', text: '' }
  });
  writeEvent(response, 'ping', {});

  for (const chunk of splitIntoChunks(text)) {
    writeEvent(response, 'content_block_delta', {
      index: 0,
      delta: { type: 'text_delta', text: chunk }
    });
  }

  writeEvent(response, 'content_block_stop', { index: 0 });
  writeEvent(response, 'message_delta', {
    delta: { stop_reason: message.stop_reason, stop_sequence: null, stop_details: null },
    usage: { output_tokens: message.usage.output_tokens }
  });
  writeEvent(response, 'message_stop', {});
  response.end();
};

export const handleAnthropic: MockHandler = async (request, response) => {
  if (request.method !== 'POST' || request.pathname !== MESSAGES_PATH) return false;

  if (!hasCredentials(request)) {
    sendAnthropicError(response, 401, 'authentication_error', 'x-api-key header is required');
    return true;
  }

  const parsed = messagesRequestSchema.safeParse(parseJson(request.rawBody));

  if (!parsed.success) {
    sendAnthropicError(response, 400, 'invalid_request_error', parsed.error.message);
    return true;
  }

  state.receivedAnthropicRequests.push({
    receivedAt: new Date().toISOString(),
    body: parsed.data
  });

  const scenario = pickScenario(request, parsed.data);

  if (scenario === AnthropicScenario.Overloaded || scenario === AnthropicScenario.RateLimited) {
    const failure = errorByScenario[scenario];

    sendAnthropicError(response, failure.status, failure.type, failure.message, failure.headers);
    return true;
  }

  if (scenario === AnthropicScenario.Timeout) {
    await sleep(TIMEOUT_DELAY_MS);

    if (response.destroyed || response.writableEnded) return true;
  }

  const answered = answerAs(scenario) ?? defaultScenario(parsed.data);
  const message = buildMessage(
    parsed.data,
    textForScenario(answered, JSON.stringify(parsed.data.messages))
  );

  if (parsed.data.stream) {
    streamMessage(response, message);
    return true;
  }

  sendJson(response, 200, message, { 'request-id': `req_${randomUUID()}` });
  return true;
};
