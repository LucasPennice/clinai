import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { icd10Keys } from './icd10Keys';

const MIN_QUERY_LENGTH = 2;

export function useIcd10SearchQuery(query: string) {
  const trimmed = query.trim();
  const { data, isFetching, isError } = useQuery({
    queryKey: icd10Keys.search(trimmed),
    queryFn: () => apiClient.services.icd10Codes.search({ query: trimmed }),
    enabled: trimmed.length >= MIN_QUERY_LENGTH,
    staleTime: Infinity
  });

  return { suggestions: data ?? [], isSearching: isFetching, isError };
}
