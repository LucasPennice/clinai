import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, type SessionUserDto, UserStatus } from '@clinai/domain';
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

const checkFoundOrThrow = (user: SessionUserDto | null): SessionUserDto => {
  if (!user) throw new BaseError(HttpStatus.Unauthorized, AppErrorCode.UNAUTHORIZED);

  return user;
};

export const userChecker = {
  checkFoundOrThrow, isTemporarilyBlocked, checkNotTemporarilyBlockedOrThrow, isActive };
