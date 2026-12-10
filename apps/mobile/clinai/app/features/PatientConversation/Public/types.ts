import type { PreConsultation } from '@clinai/domain';

export interface PatientConversationProps {
  preConsultationId: PreConsultation['id'];
  onBack: () => void;
  onOpenStudies: () => void;
  onOpenSummary: () => void;
}
