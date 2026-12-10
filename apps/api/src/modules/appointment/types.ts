import type {
  AppointmentStatus,
  AttentionStatus,
  DoctorPreConsultationStatus,
  PreConsultation,
  PreConsultationStatus,
  PreConsultationSummaryStatus,
  Sex,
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

export type PreConsultationProgress = Pick<
  AgendaRow,
  'startsAt' | 'preConsultationStatus' | 'summaryStatus'
>;

export interface RecordRow {
  appointmentId: string;
  doctorId: string;
  patientId: string;
  startsAt: Date;
  status: AppointmentStatus;
  patientFirstName: string;
  patientLastName: string;
  patientBirthDate: string;
  patientSex: Sex;
  patientHceId: string | null;
  preConsultationId: string | null;
  preConsultationStatus: PreConsultationStatus | null;
  isUrgent: boolean | null;
  urgencySource: UrgencySource | null;
  aiConsentDecidedAt: Date | null;
  summaryStatus: PreConsultationSummaryStatus | null;
}

export interface RecordTarget extends RecordRow {
  doctorStatus: DoctorPreConsultationStatus;
  patientAge: number;
}

export interface RecordOpening {
  firstOpenedAt: Date;
  isFirstOpening: boolean;
}

export interface ClinicDayRange {
  from: Date;
  to: Date;
}

export interface AgendaDetails {
  reasonsForVisit: Map<PreConsultation['id'], string>;
  initialAnswers: Map<PreConsultation['id'], string>;
  studyTypes: Map<PreConsultation['id'], StudyType[]>;
}
