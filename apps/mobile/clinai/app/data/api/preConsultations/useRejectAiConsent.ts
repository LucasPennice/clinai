import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { replaceMyPreConsultation } from './replaceMyPreConsultation';
import type { RejectAiConsentVariables } from './types';

const rejectAiConsent = ({ preConsultationId, request }: RejectAiConsentVariables) =>
  apiClient.services.preConsultations.rejectAiConsent(preConsultationId, request);

export function useRejectAiConsent() {
  return useMutation({ mutationFn: rejectAiConsent, onSuccess: replaceMyPreConsultation });
}
