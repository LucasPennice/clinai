import { type QueryKey, useQuery as useTanstackQuery } from '@tanstack/react-query';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';

const MAX_RETRIES = 2;

const isRetryable = (error: unknown) =>
  !(error instanceof BaseError) || error.httpStatus >= HttpStatus.InternalServerError;

const retry = (failureCount: number, error: unknown) =>
  failureCount < MAX_RETRIES && isRetryable(error);

export function useQuery<TData>(options: {
  queryKey: QueryKey;
  queryFn: () => Promise<TData>;
  enabled?: boolean;
  staleTime?: number;
}) {
  return useTanstackQuery({ ...options, retry, throwOnError: false });
}
