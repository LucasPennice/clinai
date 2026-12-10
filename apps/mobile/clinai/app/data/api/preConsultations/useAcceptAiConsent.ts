import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { replaceMyPreConsultation } from './replaceMyPreConsultation';
import type { AcceptAiConsentVariables } from './types';

const acceptAiConsent = ({ preConsultationId, request }: AcceptAiConsentVariables) =>
  apiClient.services.preConsultations.acceptAiConsent(preConsultationId, request);

export function useAcceptAiConsent() {
  return useMutation({ mutationFn: acceptAiConsent, onSuccess: replaceMyPreConsultation });
}
