import type { IndicatorsQueryInput } from '@clinai/api';
import type { IndicatorKind } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { indicatorsKeys } from './indicatorsKeys';

export function useIndicatorCasesQuery(indicator: IndicatorKind, query: IndicatorsQueryInput) {
  const { data, isLoading, isError } = useQuery({
    queryKey: indicatorsKeys.cases(indicator, query),
    queryFn: () => apiClient.services.indicators.listCases(indicator, query)
  });

  return { indicatorCases: data, isLoading, isError };
}
