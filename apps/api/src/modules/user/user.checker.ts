import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, UserStatus } from '@clinai/domain';
import type { LoginCandidate } from './types.ts';

const isTemporarilyBlocked = (blockedUntil: Date | null, at: Date) =>
  blockedUntil !== null && blockedUntil.getTime() > at.getTime();

const checkNotTemporarilyBlockedOrThrow = (candidate: LoginCandidate, at: Date) => {
  if (isTemporarilyBlocked(candidate.blockedUntil, at)) {
    throw new BaseError(HttpStatus.TooManyRequests, AppErrorCode.ACCOUNT_TEMPORARILY_BLOCKED);
  }
};

const isActive = <TUser extends Pick<LoginCandidate, 'status'>>(
  user: TUser | null
): user is TUser => user?.status === UserStatus.Active;

export const userChecker = { isTemporarilyBlocked, checkNotTemporarilyBlockedOrThrow, isActive };
