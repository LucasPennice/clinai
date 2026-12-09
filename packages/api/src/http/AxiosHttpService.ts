import type { AxiosError, AxiosInstance, AxiosResponse } from 'axios';

import type { HttpService, RequestConfig } from './types.ts';
import { BaseError } from '../errors/BaseError.ts';
import { parseApiError } from '../errors/parseApiError.ts';
import type { ErrorResponse } from '../types.ts';

const handleFulfilledResponse = (response: AxiosResponse) => response;

const handleRejectedResponse = (error: AxiosError<ErrorResponse> | BaseError) => {
  throw error instanceof BaseError ? error : parseApiError(error);
};

const toData = <T>(response: AxiosResponse<T>) => response.data;

export class AxiosHttpService implements HttpService {
  private readonly axiosInstance: AxiosInstance;

  constructor(axiosInstance: AxiosInstance) {
    this.axiosInstance = axiosInstance;

    this.axiosInstance.interceptors.response.use(handleFulfilledResponse, handleRejectedResponse);
  }

  get<T>(url: string, config?: RequestConfig): Promise<T> {
    return this.axiosInstance.get<T>(url, config).then(toData);
  }

  post<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T> {
    return this.axiosInstance.post<T>(url, body, config).then(toData);
  }

  put<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T> {
    return this.axiosInstance.put<T>(url, body, config).then(toData);
  }

  patch<T>(url: string, body?: unknown, config?: RequestConfig): Promise<T> {
    return this.axiosInstance.patch<T>(url, body, config).then(toData);
  }

  delete<T>(url: string, config?: RequestConfig): Promise<T> {
    return this.axiosInstance.delete<T>(url, config).then(toData);
  }
}
