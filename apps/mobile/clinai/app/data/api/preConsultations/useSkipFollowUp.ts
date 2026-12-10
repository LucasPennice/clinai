import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { storeConversation } from './storeConversation';
import type { FollowUpActionVariables } from './types';

const skipFollowUp = ({ preConsultationId, request }: FollowUpActionVariables) =>
  apiClient.services.preConsultations.skipFollowUp(preConsultationId, request);

export function useSkipFollowUp() {
  return useMutation({ mutationFn: skipFollowUp, onSuccess: storeConversation });
}
