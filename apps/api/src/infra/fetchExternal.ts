import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';

export interface FetchExternalInit extends Omit<RequestInit, 'signal'> {
  deadlineMs: number;
}

const serviceUnavailable = (cause: unknown) =>
  new BaseError(HttpStatus.ServiceUnavailable, AppErrorCode.SERVICE_UNAVAILABLE, undefined, {
    cause
  });

export const fetchExternal = async (input: string | URL, init: FetchExternalInit) => {
  const { deadlineMs, ...requestInit } = init;

  const [response, error] = await tryCatch(
    fetch(input, { ...requestInit, signal: AbortSignal.timeout(deadlineMs) })
  );

  if (!response) throw serviceUnavailable(error);

  if (response.status >= HttpStatus.InternalServerError) {
    throw serviceUnavailable(new Error(`${input.toString()} answered ${response.status}`));
  }

  return response;
};
