import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { storeConversation } from './storeConversation';
import type { AnswerConversationVariables } from './types';

const answerConversation = ({ preConsultationId, request }: AnswerConversationVariables) =>
  apiClient.services.preConsultations.answer(preConsultationId, request);

export function useAnswerConversation() {
  return useMutation({ mutationFn: answerConversation, onSuccess: storeConversation });
}
