import type { PreConsultation } from '@clinai/domain';

export interface PatientHomeProps {
  onStartPreConsultation: (preConsultationId: PreConsultation['id']) => void;
  onContinuePreConsultation: (preConsultationId: PreConsultation['id']) => void;
  onReviewSummary: (preConsultationId: PreConsultation['id']) => void;
  onOpenStudies: (preConsultationId: PreConsultation['id']) => void;
}
