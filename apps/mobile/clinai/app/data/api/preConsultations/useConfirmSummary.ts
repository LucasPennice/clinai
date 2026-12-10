import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { storeSummary } from './storeSummary';
import type { ConfirmSummaryVariables } from './types';

const confirmSummary = ({ preConsultationId, request }: ConfirmSummaryVariables) =>
  apiClient.services.preConsultations.confirmSummary(preConsultationId, request);

export function useConfirmSummary() {
  return useMutation({ mutationFn: confirmSummary, onSuccess: storeSummary });
}
