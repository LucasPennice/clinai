import type { Doctor } from './doctor.ts';
import type { Patient } from './patient.ts';
import type { Specialty } from './specialty.ts';

export enum AppointmentStatus {
  Scheduled = 'scheduled',
  Cancelled = 'cancelled',
  InProgress = 'in_progress',
  Attended = 'attended'
}

export interface Appointment {
  id: string;

  externalId: string;

  patientId: Patient['id'];

  doctorId: Doctor['id'];

  specialtyId: Specialty['id'];

  startsAt: string;

  status: AppointmentStatus;

  attentionStartedAt: string | null;

  attentionEndedAt: string | null;
}

export interface AppointmentDetailDto {
  appointment: Appointment;

  patientName: string;

  doctorName: string;
}
