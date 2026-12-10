import {
  keepPreviousData,
  type QueryKey,
  useQuery as useTanstackQuery
} from '@tanstack/react-query';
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
  refetchInterval?: (data: TData | undefined) => number | false;
  keepsPreviousData?: boolean;
}) {
  const { refetchInterval, keepsPreviousData, ...rest } = options;

  return useTanstackQuery({
    ...rest,
    refetchInterval: refetchInterval ? (query) => refetchInterval(query.state.data) : undefined,
    placeholderData: keepsPreviousData ? keepPreviousData : undefined,
    retry,
    throwOnError: false
  });
}
