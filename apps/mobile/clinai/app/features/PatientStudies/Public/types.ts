import type { PreConsultation } from '@clinai/domain';

export interface PatientStudiesProps {
  preConsultationId: PreConsultation['id'];
  onDone: () => void;
}
