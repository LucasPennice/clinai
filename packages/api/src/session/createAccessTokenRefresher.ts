import { ClientPlatform } from '@clinai/domain';
import type { SessionTokensDto } from '@clinai/domain';
import { HttpStatus } from '@clinai/config';

import { BaseError } from '../errors/BaseError.ts';
import type { AuthRepository } from '../repositories/auth.repository.ts';
import type { RefreshSessionRequest } from '../schemas/auth.schemas.ts';
import type { RefreshAccessToken, SessionConfig } from './types.ts';

const REJECTED_REFRESH_STATUSES = new Set<number>([
  HttpStatus.BadRequest,
  HttpStatus.Unauthorized,
  HttpStatus.Forbidden
]);

const isRejectedRefresh = (error: unknown) =>
  error instanceof BaseError && REJECTED_REFRESH_STATUSES.has(error.httpStatus);

export const createAccessTokenRefresher = (
  authRepository: AuthRepository,
  session: SessionConfig
): RefreshAccessToken => {
  let inFlight: Promise<string | undefined> | undefined;

  const buildRequest = async (): Promise<RefreshSessionRequest | undefined> => {
    if (session.platform === ClientPlatform.Web) {
      return {};
    }
    const refreshToken = await session.storage.getRefreshToken();
    return refreshToken ? { refreshToken } : undefined;
  };

  const storeTokens = async ({ accessToken, refreshToken }: SessionTokensDto) => {
    session.storage.setAccessToken(accessToken);
    if (refreshToken) {
      await session.storage.setRefreshToken(refreshToken);
    }
    return accessToken;
  };

  const expireSession = async () => {
    session.storage.setAccessToken(undefined);
    await session.storage.setRefreshToken(undefined);
    session.onSessionExpired();
    return undefined;
  };

  const handleRefreshError = (error: unknown) =>
    isRejectedRefresh(error) ? expireSession() : undefined;

  const refresh = async () => {
    const request = await buildRequest();
    if (!request) {
      return expireSession();
    }
    return authRepository.refresh(request).then(storeTokens, handleRefreshError);
  };

  const clearInFlight = () => {
    inFlight = undefined;
  };

  return () => {
    inFlight ??= refresh().finally(clearInFlight);
    return inFlight;
  };
};
