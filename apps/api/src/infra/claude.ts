import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type { z } from 'zod';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { env } from '@backend/infra/env.ts';

export const CLAUDE_MODEL = 'claude-sonnet-5-5';

const DEADLINE_MS = 60_000;

const client = new Anthropic({
  apiKey: env.ANTHROPIC_API_KEY,
  baseURL: env.ANTHROPIC_BASE_URL,
  timeout: DEADLINE_MS,
  maxRetries: 0
});

export type ClaudeEffort = 'low' | 'medium' | 'high';

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ClaudeStructuredRequest {
  system: string;
  messages: ClaudeMessage[];
  output: z.ZodType;
  maxTokens: number;
  effort: ClaudeEffort;
  attemptTimeoutMs?: number;
  transientRetries?: number;
}

export interface ClaudeUsage {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheCreationInputTokens: number;
  cacheReadInputTokens: number;
}

export interface ClaudeReply {
  text: string;
  completed: boolean;
  usage: ClaudeUsage;
}

const requestOptionsFor = (request: ClaudeStructuredRequest) => ({
  ...(request.attemptTimeoutMs === undefined ? {} : { timeout: request.attemptTimeoutMs }),
  ...(request.transientRetries === undefined ? {} : { maxRetries: request.transientRetries })
});

export const createStructuredMessage = async (
  request: ClaudeStructuredRequest
): Promise<ClaudeReply> => {
  const [message, error] = await tryCatch(
    client.messages.create(
      {
        model: CLAUDE_MODEL,
        max_tokens: request.maxTokens,
        system: request.system,
        messages: request.messages,
        output_config: { format: zodOutputFormat(request.output), effort: request.effort }
      },
      requestOptionsFor(request)
    )
  );

  if (error) {
    throw new BaseError(
      HttpStatus.ServiceUnavailable,
      AppErrorCode.SERVICE_UNAVAILABLE,
      undefined,
      {
        cause: error
      }
    );
  }

  return {
    text: message.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join(''),
    completed: message.stop_reason === 'end_turn',
    usage: {
      model: message.model,
      inputTokens: message.usage.input_tokens,
      outputTokens: message.usage.output_tokens,
      cacheCreationInputTokens: message.usage.cache_creation_input_tokens ?? 0,
      cacheReadInputTokens: message.usage.cache_read_input_tokens ?? 0
    }
  };
};
