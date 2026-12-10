import type { LoginResponseDto } from '@clinai/domain';

import type { AuthRepository } from '../repositories/auth.repository.ts';
import { storeSessionTokens } from './storeSessionTokens.ts';
import type { SessionConfig, SignInCredentials, StartSession } from './types.ts';

export const createSessionStarter = (
  authRepository: AuthRepository,
  session: SessionConfig
): StartSession => {
  const storeAndReturnUser = async ({ tokens, user }: LoginResponseDto) => {
    await storeSessionTokens(session.storage, tokens);
    return user;
  };

  return (credentials: SignInCredentials) =>
    authRepository
      .login({ ...credentials, platform: session.platform })
      .then(storeAndReturnUser);
};
