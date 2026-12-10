import type { Appointment, AppointmentStatus } from './appointment.ts';
import type { StudyType } from './attachedStudy.ts';
import type { UrgencySource } from './preConsultation.ts';

export enum DoctorPreConsultationStatus {
  NotStarted = 'not_started',
  InProgress = 'in_progress',
  Incomplete = 'incomplete',
  Completed = 'completed',
  CompletedWithoutSummary = 'completed_without_summary',
  NoPreConsultation = 'no_pre_consultation'
}

export enum AgendaFilter {
  All = 'all',
  Completed = 'completed',
  Urgent = 'urgent',
  NotCompleted = 'not_completed'
}

export type AttentionStatus = Exclude<AppointmentStatus, AppointmentStatus.Cancelled>;

export interface DoctorAgendaPatientDto {
  fullName: string;

  age: number;
}

export interface DoctorAgendaAppointmentDto {
  appointmentId: Appointment['id'];

  startsAt: Appointment['startsAt'];

  patient: DoctorAgendaPatientDto;

  reasonForVisit: string | null;

  preConsultationStatus: DoctorPreConsultationStatus;

  isUrgent: boolean;

  urgencySource: UrgencySource | null;

  studyTypes: StudyType[];

  attentionStatus: AttentionStatus;

  attentionStartedAt: Appointment['attentionStartedAt'];

  attentionEndedAt: Appointment['attentionEndedAt'];
}

export interface DoctorAgendaDto {
  date: string;

  filter: AgendaFilter;

  appointments: DoctorAgendaAppointmentDto[];
}
