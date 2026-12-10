import type { PlainLanguageSummarySection } from '@clinai/domain';
import { useApplySummaryCorrections } from '@mobile/data/api/preConsultations/useApplySummaryCorrections';
import { useConfirmSummary } from '@mobile/data/api/preConsultations/useConfirmSummary';
import { createClientRequestId } from '@mobile/data/device/createClientRequestId';
import { getErrorMessage } from '@mobile/data/domain/errors/getErrorMessage';
import type { UseSummaryActionsParams } from '@mobile/features/PatientSummary/_Types/UseSummaryActionsParams';

export function useSummaryActions(params: UseSummaryActionsParams) {
  const { preConsultationId, onApplied, onConfirmed } = params;
  const applySummaryCorrections = useApplySummaryCorrections();
  const confirmSummary = useConfirmSummary();

  const clearFailures = () => {
    applySummaryCorrections.reset();
    confirmSummary.reset();
  };

  const apply = (corrections: { section: PlainLanguageSummarySection; text: string }[]) => {
    clearFailures();
    applySummaryCorrections
      .exec({
        preConsultationId,
        request: { clientRequestId: createClientRequestId(), corrections }
      })
      .then(onApplied)
      .catch(() => undefined);
  };

  const confirm = () => {
    clearFailures();
    confirmSummary
      .exec({ preConsultationId, request: { clientRequestId: createClientRequestId() } })
      .then(onConfirmed)
      .catch(() => undefined);
  };

  const failure = applySummaryCorrections.error ?? confirmSummary.error;

  return {
    apply,
    confirm,
    isPending: applySummaryCorrections.isPending || confirmSummary.isPending,
    errorMessage: failure ? getErrorMessage(failure) : undefined
  };
}
