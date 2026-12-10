import type { SessionTokensDto } from '@clinai/domain';

import type { SessionStorage } from './types.ts';

export const storeSessionTokens = async (
  storage: SessionStorage,
  { accessToken, refreshToken }: SessionTokensDto
) => {
  storage.setAccessToken(accessToken);
  if (refreshToken) {
    await storage.setRefreshToken(refreshToken);
  }
  return accessToken;
};
