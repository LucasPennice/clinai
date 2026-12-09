import type { ClientPlatform } from '@clinai/domain';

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
