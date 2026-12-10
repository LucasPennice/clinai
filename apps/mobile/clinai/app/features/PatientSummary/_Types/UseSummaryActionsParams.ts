import type { PreConsultation } from '@clinai/domain';

export interface UseSummaryActionsParams {
  preConsultationId: PreConsultation['id'];
  onApplied: () => void;
  onConfirmed: () => void;
}
