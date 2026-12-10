import type { Appointment } from '@clinai/domain';

export const diagnosisKeys = {
  all: ['diagnoses'] as const,
  byAppointment: (appointmentId: Appointment['id']) =>
    [...diagnosisKeys.all, 'appointment', appointmentId] as const
};
