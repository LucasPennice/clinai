import Anthropic from '@anthropic-ai/sdk';
import assert from 'node:assert/strict';
import { AnthropicScenario, SCENARIO_HEADER } from './anthropic/scenarios.ts';
import { env } from './env.ts';

const MODEL = 'claude-sonnet-5-5';

const client = new Anthropic({
  apiKey: 'not-a-real-key',
  baseURL: `http://${env.MOCKS_HOST}:${env.MOCKS_PORT}/anthropic`,
  maxRetries: 0
});

const textOf = (message: Anthropic.Message) =>
  message.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('');

const question = await client.messages.create({
  model: MODEL,
  max_tokens: 1024,
  messages: [{ role: 'user', content: 'Me duele el pecho cuando subo escaleras.' }]
});

assert.equal(question.stop_reason, 'end_turn');
assert.equal(question.model, MODEL);
assert.ok(textOf(question).endsWith('?'));
assert.ok(question.usage.input_tokens > 0 && question.usage.output_tokens > 0);

const streamed = await client.messages
  .stream({
    model: MODEL,
    max_tokens: 1024,
    messages: [{ role: 'user', content: 'Tengo tos hace una semana.' }]
  })
  .finalMessage();

assert.equal(textOf(streamed), textOf(question));
assert.ok(streamed.usage.output_tokens > 0);

const summary = await client.messages.create({
  model: MODEL,
  max_tokens: 4096,
  output_config: {
    format: {
      type: 'json_schema',
      schema: {
        type: 'object',
        properties: { doctorVersion: { type: 'object' }, plainLanguageVersion: { type: 'object' } },
        required: ['doctorVersion', 'plainLanguageVersion']
      }
    }
  },
  messages: [{ role: 'user', content: 'Resumí la anamnesis.' }]
});

assert.equal(typeof JSON.parse(textOf(summary)).plainLanguageVersion.reason_for_visit, 'string');

const overloaded = await client.messages
  .create(
    { model: MODEL, max_tokens: 16, messages: [{ role: 'user', content: 'Hola' }] },
    { headers: { [SCENARIO_HEADER]: AnthropicScenario.Overloaded } }
  )
  .then(
    () => undefined,
    (error: unknown) => error
  );

assert.ok(overloaded instanceof Anthropic.APIError);
assert.equal(overloaded.status, 529);

console.log('Anthropic SDK works against the mock: create, stream, structured output, errors.');
