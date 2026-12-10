import type {
  AiImageInterpretation,
  Appointment,
  ConcordanceRating,
  Doctor,
  PreConsultationStatus,
  PreConsultationSummaryStatus,
  Specialty,
  UrgencySource
} from '@clinai/domain';

export interface IndicatorScope {
  doctorId: Doctor['id'] | null;
  specialtyId: Specialty['id'] | null;
}

export interface IndicatorWindow {
  from: string;
  to: string;
  startsFrom: Date;
  startsBefore: Date;
}

export interface PersonName {
  firstName: string;
  lastName: string;
}

export interface IndicatorAppointmentRow {
  appointmentId: Appointment['id'];
  startsAt: Date;
  doctorId: Doctor['id'];
  doctor: PersonName;
  patient: PersonName;
  specialtyName: Specialty['name'];
  preConsultationStatus: PreConsultationStatus | null;
  isUrgent: boolean;
  urgencySource: UrgencySource | null;
  aiConsentAccepted: boolean | null;
  aiConsentDecidedAt: Date | null;
  completedAt: Date | null;
  summaryStatus: PreConsultationSummaryStatus | null;
  summaryConfirmedAt: Date | null;
  attentionStartedAt: Date | null;
  attentionEndedAt: Date | null;
  recordFirstOpenedAt: Date | null;
  sealedAt: Date | null;
  aiCostMicroUsd: number;
}

export interface IndicatorEvaluationRow {
  startsAt: Date;
  doctorId: Doctor['id'];
  doctor: PersonName;
  patient: PersonName;
  rating: ConcordanceRating;
  comment: string | null;
  icd10Code: string;
  icd10Description: string | null;
  interpretation: AiImageInterpretation['interpretation'];
  evaluatedAt: Date;
}

export interface IndicatorData {
  appointments: IndicatorAppointmentRow[];
  evaluations: IndicatorEvaluationRow[];
}

export interface IndicatorView {
  scope: IndicatorScope;
  includePatient: boolean;
  withFilterOptions: boolean;
}
