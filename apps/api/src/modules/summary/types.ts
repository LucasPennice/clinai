import type { z } from 'zod';
import type {
  DoctorSummaryContent,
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
  confirmRequestId: string | null;
}

export interface StoredSummaryVersion {
  number: number;
  doctorContent: DoctorSummaryContent;
  plainLanguageContent: PlainLanguageSummaryContent;
  includesHceHistory: boolean;
}

export interface NewSummaryCorrection {
  summaryId: StoredSummary['id'];
  batchRequestId: string;
  section: SummaryCorrection['section'];
  text: SummaryCorrection['text'];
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

export interface DoctorSummaryView {
  status: PreConsultationSummary['status'];
  confirmedByPatientAt: Date | null;
  version: StoredSummaryVersion | null;
  corrections: SummaryCorrectionRow[];
}

export interface PatientSummaryView {
  status: PreConsultationSummary['status'];
  confirmedByPatientAt: Date | null;
  version: SummaryVersionForPatient | null;
  corrections: SummaryCorrectionRow[];
  correctionBatches: number;
}
