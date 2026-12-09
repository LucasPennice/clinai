import type { AppointmentStatus, PreConsultationStatus } from '@clinai/domain';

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
  externalUpdatedAt: Date;
}

export type ExternalAppointmentStatus = 'scheduled' | 'cancelled';

export interface ExternalAppointmentState {
  externalId: string;
  startsAt: Date;
  externalStatus: ExternalAppointmentStatus;
  externalUpdatedAt: Date;
}

export type AppointmentOwnerFilter = { doctorId: string } | { patientId: string };
