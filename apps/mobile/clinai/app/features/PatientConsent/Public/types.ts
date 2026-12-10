import type { PreConsultation } from '@clinai/domain';

export interface PatientConsentProps {
  preConsultationId: PreConsultation['id'];
  onAccepted: (preConsultationId: PreConsultation['id']) => void;
  onRejected: () => void;
  onBack: () => void;
}
