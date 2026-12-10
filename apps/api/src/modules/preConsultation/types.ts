import type {
  Appointment,
  AppointmentStatus,
  Patient,
  PreConsultation,
  PreConsultationStatus,
  PreConsultationSummaryStatus,
  QuestionTree,
  Specialty
} from '@clinai/domain';

export interface PatientPreConsultationRow {
  id: PreConsultation['id'];
  appointmentId: Appointment['id'];
  startsAt: Date;
  appointmentStatus: AppointmentStatus;
  doctorFirstName: string;
  doctorLastName: string;
  specialtyName: string;
  status: PreConsultationStatus;
  isUrgent: boolean;
  summaryStatus: PreConsultationSummaryStatus | null;
}

export interface ConsentTargetRow {
  id: PreConsultation['id'];
  patientId: Patient['id'];
  specialtyId: Specialty['id'];
  appointmentStatus: AppointmentStatus;
  startsAt: Date;
  aiConsentDecidedAt: Date | null;
  aiConsentRequestId: string | null;
}

export interface ConsentTarget extends ConsentTargetRow {
  isClosed: boolean;
  isEnabled: boolean;
}

export interface ConsentDecision {
  preConsultationId: PreConsultation['id'];
  specialtyId: Specialty['id'];
  accepted: boolean;
  requestId: string;
  textVersion: string | null;
  decidedAt: Date;
}

export interface DecidedConsent {
  id: PreConsultation['id'];
  questionTreeId: QuestionTree['id'] | null;
}

export interface ConversationTargetRow {
  id: PreConsultation['id'];
  patientId: Patient['id'];
  questionTreeId: QuestionTree['id'] | null;
  isUrgent: boolean;
  aiConsentAccepted: boolean | null;
  appointmentStatus: AppointmentStatus;
  startsAt: Date;
}

export interface ConversationTarget extends ConversationTargetRow {
  isClosed: boolean;
}
