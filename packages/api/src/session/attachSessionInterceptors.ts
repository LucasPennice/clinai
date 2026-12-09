import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { HttpStatus } from '@clinai/config';

import type { RefreshAccessToken, SessionStorage } from './types.ts';

declare module 'axios' {
  interface AxiosRequestConfig {
    retriedAfterRefresh?: boolean;
  }
}

const isRetryableUnauthorized = (config: InternalAxiosRequestConfig | undefined, status?: number) =>
  config !== undefined &&
  status === HttpStatus.Unauthorized &&
  Boolean(config.headers.Authorization) &&
  !config.retriedAfterRefresh;

export const attachSessionInterceptors = (
  instance: AxiosInstance,
  storage: SessionStorage,
  refreshAccessToken: RefreshAccessToken
) => {
  const addAccessToken = (config: InternalAxiosRequestConfig) => {
    const accessToken = storage.getAccessToken();
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  };

  const retryWithFreshToken = async (error: AxiosError) => {
    const { config, response } = error;
    if (!config || !isRetryableUnauthorized(config, response?.status)) {
      throw error;
    }
    const accessToken = await refreshAccessToken();
    if (!accessToken) {
      throw error;
    }
    return instance.request({ ...config, retriedAfterRefresh: true });
  };

  instance.interceptors.request.use(addAccessToken);
  instance.interceptors.response.use((response) => response, retryWithFreshToken);
};
