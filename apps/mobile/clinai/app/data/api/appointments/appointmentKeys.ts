import type { AgendaFilter, Appointment } from '@clinai/domain';

export const appointmentKeys = {
  all: ['appointments'] as const,
  agenda: (date: string, filter: AgendaFilter) =>
    [...appointmentKeys.all, 'agenda', date, filter] as const,
  detail: (appointmentId: Appointment['id']) =>
    [...appointmentKeys.all, 'detail', appointmentId] as const
};
