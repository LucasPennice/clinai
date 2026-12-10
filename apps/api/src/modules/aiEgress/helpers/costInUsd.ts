import { CLAUDE_MODEL } from '@clinai/config';
import type { ClaudeUsage } from '@backend/infra/claude.ts';

const TOKENS_PER_MILLION = 1_000_000;
const USD_DECIMALS = 6;

export const costInUsd = (usage: ClaudeUsage) => {
  const prices = CLAUDE_MODEL.usdPerMillionTokens;
  const total =
    usage.inputTokens * prices.input +
    usage.outputTokens * prices.output +
    usage.cacheCreationInputTokens * prices.cacheWrite +
    usage.cacheReadInputTokens * prices.cacheRead;

  return (total / TOKENS_PER_MILLION).toFixed(USD_DECIMALS);
};
