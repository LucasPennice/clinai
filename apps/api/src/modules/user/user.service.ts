import { LOGIN_BLOCK_DURATION_MINUTES, MAX_FAILED_LOGIN_ATTEMPTS } from '@clinai/config';
import type { User } from '@clinai/domain';
import { verifyPassword } from '@backend/infra/passwordHash.ts';
import { UNKNOWN_USER_PASSWORD_HASH } from './constants.ts';
import type { LoginCandidate } from './types.ts';
import { userRepository } from './user.repository.ts';

const MINUTE_MS = 60 * 1000;

const passwordMatches = (candidate: LoginCandidate | null, password: string) =>
  verifyPassword(candidate?.passwordHash ?? UNKNOWN_USER_PASSWORD_HASH, password).then(
    (matches) => matches && candidate !== null
  );

const registerFailedLogin = (userId: User['id'], at: Date) =>
  userRepository.registerFailedLogin(userId, {
    maxAttempts: MAX_FAILED_LOGIN_ATTEMPTS,
    blockUntil: new Date(at.getTime() + LOGIN_BLOCK_DURATION_MINUTES * MINUTE_MS)
  });

export const userService = {
  findSessionUserById: userRepository.findSessionUserById,
  findLoginCandidateByEmail: userRepository.findLoginCandidateByEmail,
  passwordMatches,
  registerFailedLogin,
  registerSuccessfulLogin: userRepository.registerSuccessfulLogin
};
