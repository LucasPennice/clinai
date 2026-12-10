import type {
  AppointmentStatus,
  AttentionStatus,
  PreConsultation,
  PreConsultationStatus,
  PreConsultationSummaryStatus,
  StudyType,
  UrgencySource
} from '@clinai/domain';

export interface AppointmentDetailRow {
  id: string;
  externalId: string;
  patientId: string;
  doctorId: string;
  specialtyId: string;
  startsAt: Date;
  status: AppointmentStatus;
  attentionStartedAt: Date | null;
  attentionEndedAt: Date | null;
  patientFirstName: string;
  patientLastName: string;
  doctorFirstName: string;
  doctorLastName: string;
  preConsultationId: string | null;
  preConsultationStatus: PreConsultationStatus | null;
}

export interface ExternalAppointmentReferences {
  patientHceId: string;
  doctorExternalId: string;
  specialtySlug: string;
}

export interface AppointmentOwners {
  patientId: string;
  doctorId: string;
  specialtyId: string;
}

export interface ExternalAppointmentSnapshot extends AppointmentOwners {
  externalId: string;
  startsAt: Date;
  status: AppointmentStatus;
  attentionStartedAt: Date | null;
  attentionEndedAt: Date | null;
  externalUpdatedAt: Date;
}

export type ExternalAppointmentStatus = 'scheduled' | 'in_attention' | 'attended' | 'cancelled';

export interface ExternalAppointmentState {
  externalId: string;
  startsAt: Date;
  externalStatus: ExternalAppointmentStatus;
  attentionStartedAt: Date | null;
  attentionEndedAt: Date | null;
  externalUpdatedAt: Date;
}

export interface AgendaRow {
  appointmentId: string;
  startsAt: Date;
  status: AppointmentStatus;
  attentionStartedAt: Date | null;
  attentionEndedAt: Date | null;
  patientFirstName: string;
  patientLastName: string;
  patientBirthDate: string;
  preConsultationId: string | null;
  preConsultationStatus: PreConsultationStatus | null;
  isUrgent: boolean | null;
  urgencySource: UrgencySource | null;
  summaryStatus: PreConsultationSummaryStatus | null;
}

export type AttendableAgendaRow = AgendaRow & { status: AttentionStatus };

export interface ClinicDayRange {
  from: Date;
  to: Date;
}

export interface AgendaDetails {
  reasonsForVisit: Map<PreConsultation['id'], string>;
  initialAnswers: Map<PreConsultation['id'], string>;
  studyTypes: Map<PreConsultation['id'], StudyType[]>;
}
