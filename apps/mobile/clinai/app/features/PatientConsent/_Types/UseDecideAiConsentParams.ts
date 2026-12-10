import type { PreConsultation } from '@clinai/domain';

export interface UseDecideAiConsentParams {
  preConsultationId: PreConsultation['id'];
  onAccepted: (preConsultationId: PreConsultation['id']) => void;
  onRejected: () => void;
}
