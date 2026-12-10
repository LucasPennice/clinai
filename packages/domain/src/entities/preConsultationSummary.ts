import type { AttachedStudyForPatientDto } from './attachedStudy.ts';
import type { PreConsultation, UrgencySource } from './preConsultation.ts';

export enum PreConsultationSummaryStatus {
  Generating = 'generating',
  Ready = 'ready',
  Updating = 'updating',
  NotGenerated = 'not_generated'
}

export enum PlainLanguageSummarySection {
  ReasonForVisit = 'reason_for_visit',
  Since = 'since',
  OtherSymptoms = 'other_symptoms',
  Medication = 'medication',
  Allergies = 'allergies'
}

export interface SummarySymptom {
  description: string;

  onset: string;

  intensity: string;

  evolution: string;
}

export interface SummaryAlarmSymptom {
  description: string;

  source: UrgencySource;
}

export interface HcePatientDiscrepancy {
  topic: string;

  patientReport: string;

  hceRecord: string;
}

export interface DoctorSummaryContent {
  reasonForVisit: string;

  symptoms: SummarySymptom[];

  currentMedication: string;

  allergies: string;

  medicalHistory: string;

  alarmSymptoms: SummaryAlarmSymptom[];

  hceDiscrepancies: HcePatientDiscrepancy[];
}

export type PlainLanguageSummaryContent = Record<PlainLanguageSummarySection, string>;

export interface PreConsultationSummary {
  id: string;

  preConsultationId: PreConsultation['id'];

  status: PreConsultationSummaryStatus;

  confirmedByPatientAt: string | null;

  createdAt: string;
}

export interface PreConsultationSummaryVersion {
  id: string;

  summaryId: PreConsultationSummary['id'];

  number: number;

  doctorContent: DoctorSummaryContent;

  plainLanguageContent: PlainLanguageSummaryContent;

  includesHceHistory: boolean;

  createdAt: string;
}

export interface SummaryCorrection {
  id: string;

  summaryId: PreConsultationSummary['id'];

  section: PlainLanguageSummarySection;

  text: string;

  incorporatedInVersion: PreConsultationSummaryVersion['number'] | null;

  createdAt: string;
}

export interface SummaryCorrectionDto {
  id: SummaryCorrection['id'];

  section: SummaryCorrection['section'];

  text: SummaryCorrection['text'];

  isIncorporated: boolean;
}

export interface PatientSummaryDto {
  preConsultationId: PreConsultation['id'];

  status: PreConsultationSummaryStatus;

  versionNumber: PreConsultationSummaryVersion['number'] | null;

  plainLanguageContent: PlainLanguageSummaryContent | null;

  attachedStudies: AttachedStudyForPatientDto[];

  corrections: SummaryCorrectionDto[];

  remainingCorrections: number;

  doctorName: string;

  confirmedAt: PreConsultationSummary['confirmedByPatientAt'];

  isClosed: boolean;
}
