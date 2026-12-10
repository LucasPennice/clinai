import type { IndicatorsQueryInput } from '@clinai/api';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { indicatorsKeys } from './indicatorsKeys';

export function useIndicatorsQuery(query: IndicatorsQueryInput) {
  const { data, isLoading, isError } = useQuery({
    queryKey: indicatorsKeys.summary(query),
    queryFn: () => apiClient.services.indicators.get(query),
    keepsPreviousData: true
  });

  return { indicators: data, isLoading, isError };
}
