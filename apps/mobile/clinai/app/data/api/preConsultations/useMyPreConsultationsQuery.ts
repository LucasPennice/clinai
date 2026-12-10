import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { preConsultationKeys } from './preConsultationKeys';

export function useMyPreConsultationsQuery() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: preConsultationKeys.mine(),
    queryFn: apiClient.services.preConsultations.listMine
  });

  return { preConsultations: data ?? [], isLoading, isError, error };
}
