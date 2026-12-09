import type { Doctor } from './doctor.ts';
import type { Patient } from './patient.ts';
import type { PreConsultation } from './preConsultation.ts';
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

export interface AppointmentPreConsultationDto {
  id: PreConsultation['id'];

  status: PreConsultation['status'];

  isEnabled: boolean;
}

export interface AppointmentDetailDto {
  appointment: Appointment;

  preConsultation: AppointmentPreConsultationDto | null;

  patientName: string;

  doctorName: string;
}
