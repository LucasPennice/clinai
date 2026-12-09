import type { AxiosError } from 'axios';
import { AppErrorCode } from '@clinai/domain';
import { HttpStatus } from '@clinai/config';
import type { ErrorResponse } from '../types.ts';
import { BaseError } from './BaseError.ts';

const isCanceledAxiosError = (error: AxiosError<ErrorResponse>) =>
  error.code === 'ERR_CANCELED' || error.name === 'CanceledError';

export function parseApiError(error: AxiosError<ErrorResponse>): BaseError {
  if (isCanceledAxiosError(error)) {
    return new BaseError(HttpStatus.ClientClosedRequest, AppErrorCode.REQUEST_CANCELED);
  }

  if (!error.response) {
    return new BaseError(HttpStatus.ServiceUnavailable, AppErrorCode.NETWORK_ERROR);
  }

  const { data, status } = error.response;

  return new BaseError(status, data?.code ?? AppErrorCode.UNKNOWN_ERROR, data?.data);
}
