import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, ClientPlatform, type User, UserRole } from '@clinai/domain';
import type { StoredSession } from './types.ts';

const ROLES_ALLOWED_ON_PLATFORM: Record<ClientPlatform, readonly User['role'][]> = {
  [ClientPlatform.Ios]: [UserRole.Patient],
  [ClientPlatform.Android]: [UserRole.Patient],
  [ClientPlatform.Web]: [UserRole.Patient, UserRole.Doctor, UserRole.Admin]
};

const wasAlreadyUsed = (session: StoredSession) =>
  session.rotatedAt !== null || session.revokedAt !== null;

const isExpired = (session: StoredSession, at: Date) => session.expiresAt.getTime() <= at.getTime();

const isRoleAllowedOn = (role: User['role'], platform: ClientPlatform) =>
  ROLES_ALLOWED_ON_PLATFORM[platform].includes(role);

const checkRoleAllowedOnOrThrow = (role: User['role'], platform: ClientPlatform) => {
  if (!isRoleAllowedOn(role, platform)) {
    throw new BaseError(HttpStatus.Forbidden, AppErrorCode.PLATFORM_NOT_ALLOWED);
  }
};

export const sessionChecker = { wasAlreadyUsed, isExpired, isRoleAllowedOn, checkRoleAllowedOnOrThrow };
