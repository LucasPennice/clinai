import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { storeSummary } from './storeSummary';
import type { ApplySummaryCorrectionsVariables } from './types';

const applySummaryCorrections = ({
  preConsultationId,
  request
}: ApplySummaryCorrectionsVariables) =>
  apiClient.services.preConsultations.applySummaryCorrections(preConsultationId, request);

export function useApplySummaryCorrections() {
  return useMutation({ mutationFn: applySummaryCorrections, onSuccess: storeSummary });
}
