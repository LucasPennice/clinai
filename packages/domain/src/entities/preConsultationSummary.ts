import type { PreConsultation } from './preConsultation.ts';

export enum PreConsultationSummaryStatus {
  Pending = 'pending',
  Ready = 'ready',
  Failed = 'failed'
}

export interface ClinicalSummaryContent {
  reasonForVisit: string;

  symptoms: string;

  evolution: string;

  medication: string;

  medicalHistory: string;
}

export interface PreConsultationSummary {
  id: string;

  preConsultationId: PreConsultation['id'];

  status: PreConsultationSummaryStatus;

  content: ClinicalSummaryContent | null;

  plainLanguageContent: ClinicalSummaryContent | null;

  includesHceHistory: boolean;

  confirmedByPatientAt: string | null;

  createdAt: string;
}
