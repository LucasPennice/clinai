import type { PatientPreConsultationDto } from '@clinai/domain';

export interface PreConsultationCardProps {
  preConsultation: PatientPreConsultationDto;
  isNext: boolean;
  onStart: () => void;
  onContinue: () => void;
  onReviewSummary: () => void;
}
