import type { Appointment } from '@clinai/domain';

export const aiAnalysisKeys = {
  all: ['aiAnalysis'] as const,
  byAppointment: (appointmentId: Appointment['id']) =>
    [...aiAnalysisKeys.all, 'appointment', appointmentId] as const
};
