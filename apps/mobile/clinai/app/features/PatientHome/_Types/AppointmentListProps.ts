import type { PatientPreConsultationDto, PreConsultation } from '@clinai/domain';

export interface AppointmentListProps {
  preConsultations: PatientPreConsultationDto[];
  onStartPreConsultation: (preConsultationId: PreConsultation['id']) => void;
  onContinuePreConsultation: (preConsultationId: PreConsultation['id']) => void;
  onReviewSummary: (preConsultationId: PreConsultation['id']) => void;
}
