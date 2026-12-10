import type { PreConsultation } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { preConsultationKeys } from './preConsultationKeys';

export function useConversationQuery(preConsultationId: PreConsultation['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: preConsultationKeys.conversation(preConsultationId),
    queryFn: () => apiClient.services.preConsultations.getConversation(preConsultationId)
  });

  return { conversation: data, isLoading, isError };
}
