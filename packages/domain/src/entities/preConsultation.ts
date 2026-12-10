import type { Appointment } from './appointment.ts';
import type { PreConsultationSummaryStatus } from './preConsultationSummary.ts';
import type { QuestionTree } from './questionTree.ts';

export enum PreConsultationStatus {
  NotStarted = 'not_started',
  InProgress = 'in_progress',
  Completed = 'completed',
  Rejected = 'rejected'
}

export enum UrgencySource {
  Tree = 'tree',
  Ai = 'ai'
}

export enum AiConsentDecision {
  Accepted = 'accepted',
  Rejected = 'rejected'
}

export interface AiConsent {
  decision: AiConsentDecision;

  decidedAt: string;

  textVersion: string | null;
}

export interface PreConsultation {
  id: string;

  appointmentId: Appointment['id'];

  questionTreeId: QuestionTree['id'] | null;

  status: PreConsultationStatus;

  isUrgent: boolean;

  urgencySource: UrgencySource | null;

  aiConsent: AiConsent | null;

  startedAt: string | null;

  completedAt: string | null;
}

export interface PatientPreConsultationDto {
  id: PreConsultation['id'];

  appointmentId: Appointment['id'];

  startsAt: Appointment['startsAt'];

  doctorName: string;

  specialtyName: string;

  status: PreConsultationStatus;

  isUrgent: boolean;

  isEnabled: boolean;

  isClosed: boolean;

  summaryStatus: PreConsultationSummaryStatus | null;
}
