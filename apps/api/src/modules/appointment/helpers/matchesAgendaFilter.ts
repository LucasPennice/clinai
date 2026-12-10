import {
  AgendaFilter,
  type DoctorAgendaAppointmentDto,
  DoctorPreConsultationStatus
} from '@clinai/domain';

const COMPLETED_STATUSES = new Set([
  DoctorPreConsultationStatus.Completed,
  DoctorPreConsultationStatus.CompletedWithoutSummary
]);

const NOT_COMPLETED_STATUSES = new Set([
  DoctorPreConsultationStatus.NotStarted,
  DoctorPreConsultationStatus.InProgress,
  DoctorPreConsultationStatus.Incomplete
]);

export const matchesAgendaFilter = (
  appointment: DoctorAgendaAppointmentDto,
  filter: AgendaFilter
) => {
  switch (filter) {
    case AgendaFilter.Completed:
      return COMPLETED_STATUSES.has(appointment.preConsultationStatus);
    case AgendaFilter.Urgent:
      return appointment.isUrgent;
    case AgendaFilter.NotCompleted:
      return NOT_COMPLETED_STATUSES.has(appointment.preConsultationStatus);
    default:
      return true;
  }
};
