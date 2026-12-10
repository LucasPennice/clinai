import type { Request, Response } from 'express';
import { loginSchema, logoutSchema, refreshSessionSchema } from '@clinai/api';
import { REFRESH_TOKEN_COOKIE } from '@clinai/config';
import { ClientPlatform } from '@clinai/domain';
import type { ActorLocals, OriginLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import {
  getSessionUser,
  login,
  logout,
  refreshSession,
  type IssuedSession
} from '@backend/workflows/auth.ts';

type OriginResponse = Response<unknown, OriginLocals>;

const presentedRefreshToken = (request: Request, bodyToken: string | undefined) => {
  const cookieToken: unknown = request.cookies?.[REFRESH_TOKEN_COOKIE];

  return bodyToken ?? (typeof cookieToken === 'string' ? cookieToken : undefined);
};

const sendSession = <TBody>(response: OriginResponse, issued: IssuedSession<TBody>) => {
  if (issued.platform === ClientPlatform.Web) {
    respond.setRefreshCookie(response, issued.refreshToken, issued.refreshExpiresAt);
  }

  return respond.ok(response, issued.body);
};

export const authController = {
  login: async (request: Request, response: OriginResponse) => {
    const input = respond.parseOrThrow(loginSchema, request.body);

    return sendSession(response, await login(response.locals.origin, input));
  },

  refresh: async (request: Request, response: OriginResponse) => {
    const { refreshToken } = respond.parseOrThrow(refreshSessionSchema, request.body ?? {});

    return sendSession(
      response,
      await refreshSession(response.locals.origin, presentedRefreshToken(request, refreshToken))
    );
  },

  logout: async (request: Request, response: OriginResponse) => {
    const { refreshToken } = respond.parseOrThrow(logoutSchema, request.body ?? {});

    await logout(response.locals.origin, presentedRefreshToken(request, refreshToken));
    respond.clearRefreshCookie(response);

    return respond.noContent(response);
  },

  me: async (_request: Request, response: Response<unknown, ActorLocals>) =>
    respond.ok(response, await getSessionUser(response.locals.actor))
};
