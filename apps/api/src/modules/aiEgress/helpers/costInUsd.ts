import type { ClaudeUsage } from '@backend/infra/claude.ts';

const TOKENS_PER_MILLION = 1_000_000;
const USD_DECIMALS = 6;

const SONNET_5_5_USD_PER_MILLION = {
  input: 2,
  output: 10,
  cacheWrite: 2.5,
  cacheRead: 0.1
};

export const costInUsd = (usage: ClaudeUsage) => {
  const prices = SONNET_5_5_USD_PER_MILLION;
  const total =
    usage.inputTokens * prices.input +
    usage.outputTokens * prices.output +
    usage.cacheCreationInputTokens * prices.cacheWrite +
    usage.cacheReadInputTokens * prices.cacheRead;

  return (total / TOKENS_PER_MILLION).toFixed(USD_DECIMALS);
};
