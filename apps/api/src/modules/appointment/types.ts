import type { AppointmentStatus } from '@clinai/domain';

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
}
