import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { storeConversation } from './storeConversation';
import type { FollowUpActionVariables } from './types';

const retryFollowUp = ({ preConsultationId, request }: FollowUpActionVariables) =>
  apiClient.services.preConsultations.retryFollowUp(preConsultationId, request);

export function useRetryFollowUp() {
  return useMutation({ mutationFn: retryFollowUp, onSuccess: storeConversation });
}
