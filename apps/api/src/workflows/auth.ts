import { BaseError, type LoginRequest } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AppErrorCode,
  ClientPlatform,
  type LoginResponseDto,
  type SessionUserDto,
  type SessionTokensDto,
  type User
} from '@clinai/domain';
import { signAccessToken } from '@backend/infra/accessToken.ts';
import { now } from '@backend/infra/clock.ts';
import { findUserIdentity } from '@backend/infra/identity/findUserIdentity.ts';
import type { Actor, RequestOrigin } from '@backend/infra/identity/types.ts';
import { type AuditAction, auditService } from '@backend/modules/audit/index.ts';
import {
  sessionChecker,
  sessionService,
  type StoredSession
} from '@backend/modules/session/index.ts';
import { userChecker, userService } from '@backend/modules/user/index.ts';

export interface IssuedSession<TBody> {
  platform: ClientPlatform;
  refreshToken: string;
  refreshExpiresAt: Date;
  body: TBody;
}

const recordUserEvent = (origin: RequestOrigin, action: AuditAction, userId: User['id'] | null) =>
  auditService.record({ userId, action, entityType: 'user', entityId: userId, ...origin });

const invalidCredentials = () =>
  new BaseError(HttpStatus.Unauthorized, AppErrorCode.INVALID_CREDENTIALS);

const sessionExpired = () => new BaseError(HttpStatus.Unauthorized, AppErrorCode.SESSION_EXPIRED);

const tokensFor = (platform: ClientPlatform, accessToken: string, refreshToken: string) =>
  platform === ClientPlatform.Web ? { accessToken } : { accessToken, refreshToken };

export const login = async (
  origin: RequestOrigin,
  input: LoginRequest
): Promise<IssuedSession<LoginResponseDto>> => {
  const at = now();
  const candidate = await userService.findLoginCandidateByEmail(input.email);

  if (candidate && userChecker.isTemporarilyBlocked(candidate.blockedUntil, at)) {
    await recordUserEvent(origin, 'login_while_blocked', candidate.id);
    userChecker.checkNotTemporarilyBlockedOrThrow(candidate, at);
  }

  const passwordMatches = await userService.passwordMatches(candidate, input.password);

  if (!candidate || !passwordMatches || !userChecker.isActive(candidate)) {
    await recordUserEvent(origin, 'login_failed', candidate?.id ?? null);

    const blockedUntil = candidate ? await userService.registerFailedLogin(candidate.id, at) : null;

    if (candidate && userChecker.isTemporarilyBlocked(blockedUntil, at)) {
      await recordUserEvent(origin, 'account_temporarily_blocked', candidate.id);
    }

    throw invalidCredentials();
  }

  if (!sessionChecker.isRoleAllowedOn(candidate.role, input.platform)) {
    await recordUserEvent(origin, 'login_platform_denied', candidate.id);
    sessionChecker.checkRoleAllowedOnOrThrow(candidate.role, input.platform);
  }

  await userService.registerSuccessfulLogin(candidate.id, at);
  const issued = await sessionService.start({ userId: candidate.id, platform: input.platform }, at);
  const accessToken = await signAccessToken({ id: candidate.id, role: candidate.role });
  await recordUserEvent(origin, 'login_succeeded', candidate.id);

  return {
    platform: input.platform,
    refreshToken: issued.refreshToken,
    refreshExpiresAt: issued.expiresAt,
    body: {
      tokens: tokensFor(input.platform, accessToken, issued.refreshToken),
      user: {
        id: candidate.id,
        role: candidate.role,
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        specialtyNames: candidate.specialtyNames
      }
    }
  };
};

const revokeReusedFamily = async (origin: RequestOrigin, session: StoredSession, at: Date) => {
  await sessionService.revokeFamily(session.familyId, at);
  await recordUserEvent(origin, 'refresh_token_reused', session.userId);
};

export const refreshSession = async (
  origin: RequestOrigin,
  refreshToken: string | undefined
): Promise<IssuedSession<SessionTokensDto>> => {
  const at = now();
  const session = refreshToken ? await sessionService.findByRefreshToken(refreshToken) : null;

  if (!session || sessionChecker.isExpired(session, at)) throw sessionExpired();

  if (sessionChecker.wasAlreadyUsed(session)) {
    await revokeReusedFamily(origin, session, at);
    throw sessionExpired();
  }

  const identity = await findUserIdentity(session.userId);

  if (!userChecker.isActive(identity)) {
    await sessionService.revokeFamily(session.familyId, at);
    throw sessionExpired();
  }

  const issued = await sessionService.rotate(session, at);

  if (!issued) {
    await revokeReusedFamily(origin, session, at);
    throw sessionExpired();
  }

  const accessToken = await signAccessToken({ id: session.userId, role: identity.role });

  return {
    platform: session.platform,
    refreshToken: issued.refreshToken,
    refreshExpiresAt: issued.expiresAt,
    body: tokensFor(session.platform, accessToken, issued.refreshToken)
  };
};

export const logout = async (origin: RequestOrigin, refreshToken: string | undefined) => {
  const session = refreshToken ? await sessionService.findByRefreshToken(refreshToken) : null;

  if (!session) return;

  await sessionService.revokeFamily(session.familyId, now());
  await recordUserEvent(origin, 'logout', session.userId);
};

export const getSessionUser = async (actor: Actor): Promise<SessionUserDto> =>
  userChecker.checkFoundOrThrow(await userService.findSessionUserById(actor.user.id));
