import type { PreConsultation } from '@clinai/domain';

export interface PatientSummaryProps {
  preConsultationId: PreConsultation['id'];
  onBack: () => void;
  onChangeStudies: () => void;
  onConfirmed: () => void;
}
