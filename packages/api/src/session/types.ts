import type { ClientPlatform, SessionUserDto } from '@clinai/domain';

import type { LoginRequest } from '../schemas/auth.schemas.ts';

export interface SessionStorage {
  getAccessToken: () => string | undefined;

  setAccessToken: (accessToken: string | undefined) => void;

  getRefreshToken: () => Promise<string | undefined>;

  setRefreshToken: (refreshToken: string | undefined) => Promise<void>;
}

export interface SessionConfig {
  platform: ClientPlatform;

  storage: SessionStorage;

  onSessionExpired: () => void;
}

export type RefreshAccessToken = () => Promise<string | undefined>;

export type SignInCredentials = Omit<LoginRequest, 'platform'>;

export type StartSession = (credentials: SignInCredentials) => Promise<SessionUserDto>;
