import type { z } from 'zod';
import type {
  PlainLanguageSummaryContent,
  PreConsultation,
  PreConsultationSummary,
  PreConsultationSummaryStatus,
  SummaryCorrection
} from '@clinai/domain';
import type { summaryOutputSchema } from './constants.ts';

export type SummaryOutput = z.infer<typeof summaryOutputSchema>;

export interface StoredSummary {
  id: string;
  preConsultationId: PreConsultation['id'];
  status: PreConsultationSummaryStatus;
  confirmedByPatientAt: Date | null;
}

export interface SummaryVersionForPatient {
  number: number;
  plainLanguageContent: PlainLanguageSummaryContent;
}

export interface SummaryCorrectionRow {
  id: SummaryCorrection['id'];
  section: SummaryCorrection['section'];
  text: SummaryCorrection['text'];
  incorporatedInVersion: SummaryCorrection['incorporatedInVersion'];
}

export interface PatientSummaryView {
  status: PreConsultationSummary['status'];
  confirmedByPatientAt: Date | null;
  version: SummaryVersionForPatient | null;
  corrections: SummaryCorrectionRow[];
  correctionBatches: number;
}
