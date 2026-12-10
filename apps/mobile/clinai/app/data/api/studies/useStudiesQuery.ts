import type { PreConsultation } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { studyKeys } from './studyKeys';

export function useStudiesQuery(preConsultationId: PreConsultation['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: studyKeys.list(preConsultationId),
    queryFn: () => apiClient.services.studies.list(preConsultationId)
  });

  return { studies: data, isLoading, isError };
}
