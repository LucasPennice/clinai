export const CLAUDE_MODEL = {
  id: 'claude-sonnet-5-5',
  usdPerMillionTokens: {
    input: 2,
    output: 10,
    cacheWrite: 2.5,
    cacheRead: 0.1
  }
} as const;
