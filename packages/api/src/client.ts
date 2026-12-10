import axios from 'axios';
import { ClientPlatform } from '@clinai/domain';

import { AxiosHttpService } from './http/AxiosHttpService.ts';
import { createAppointmentRepository } from './repositories/appointment.repository.ts';
import { createAuthRepository } from './repositories/auth.repository.ts';
import { attachSessionInterceptors } from './session/attachSessionInterceptors.ts';
import { createAccessTokenRefresher } from './session/createAccessTokenRefresher.ts';
import type { SessionConfig } from './session/types.ts';

export interface ApiClientConfig {
  baseUrl: string;

  session: SessionConfig;
}

export const createApiClient = ({ baseUrl, session }: ApiClientConfig) => {
  const axiosConfig = {
    baseURL: baseUrl,
    withCredentials: session.platform === ClientPlatform.Web
  };

  const refreshAccessToken = createAccessTokenRefresher(
    createAuthRepository(new AxiosHttpService(axios.create(axiosConfig))),
    session
  );

  const instance = axios.create(axiosConfig);
  attachSessionInterceptors(instance, session.storage, refreshAccessToken);
  const http = new AxiosHttpService(instance);

  return {
    http,
    session: { refreshAccessToken },
    services: {
      auth: createAuthRepository(http),
      appointments: createAppointmentRepository(http)
    }
  };
};

export type ApiClient = ReturnType<typeof createApiClient>;
