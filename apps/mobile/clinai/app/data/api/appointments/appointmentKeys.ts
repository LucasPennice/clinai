import type { AgendaFilter, Appointment } from '@clinai/domain';

export const appointmentKeys = {
  all: ['appointments'] as const,
  agenda: (date: string, filter: AgendaFilter) =>
    [...appointmentKeys.all, 'agenda', date, filter] as const,
  record: (appointmentId: Appointment['id']) =>
    [...appointmentKeys.all, 'record', appointmentId] as const,
  conversation: (appointmentId: Appointment['id']) =>
    [...appointmentKeys.all, 'conversation', appointmentId] as const,
  hceHistory: (appointmentId: Appointment['id']) =>
    [...appointmentKeys.all, 'hceHistory', appointmentId] as const
};
