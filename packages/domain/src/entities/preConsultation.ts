import type { Appointment } from './appointment.ts';
import type { QuestionTree } from './questionTree.ts';

export enum PreConsultationStatus {
  NotStarted = 'not_started',
  InProgress = 'in_progress',
  Completed = 'completed',
  Rejected = 'rejected'
}

export interface AiConsent {
  accepted: boolean;

  decidedAt: string;
}

export interface PreConsultation {
  id: string;

  appointmentId: Appointment['id'];

  questionTreeId: QuestionTree['id'] | null;

  status: PreConsultationStatus;

  isUrgent: boolean;

  aiConsent: AiConsent | null;

  startedAt: string | null;

  completedAt: string | null;
}
