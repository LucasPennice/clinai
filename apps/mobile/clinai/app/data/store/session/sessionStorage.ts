import type { SessionStorage } from '@clinai/api';
import { environment } from '@clinai/mobile-shared/infra/external/environment/environment';
import { secureStorage } from '@clinai/mobile-shared/infra/external/secureStorage/secureStorage';

const REFRESH_TOKEN_KEY = 'clinai.refreshToken';

const accessTokenHolder: { current: string | undefined } = { current: undefined };

const readRefreshToken = async () =>
  environment.isWeb ? undefined : (await secureStorage.read(REFRESH_TOKEN_KEY)).value;

const writeRefreshToken = async (refreshToken: string | undefined) => {
  if (environment.isWeb) return;

  await secureStorage.write(REFRESH_TOKEN_KEY, refreshToken);
};

export const sessionStorage: SessionStorage = {
  getAccessToken: () => accessTokenHolder.current,
  setAccessToken: (accessToken) => {
    accessTokenHolder.current = accessToken;
  },
  getRefreshToken: readRefreshToken,
  setRefreshToken: writeRefreshToken
};
