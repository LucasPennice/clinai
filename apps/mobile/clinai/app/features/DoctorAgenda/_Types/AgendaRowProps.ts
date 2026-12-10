import type { Appointment, DoctorAgendaAppointmentDto } from '@clinai/domain';

export interface AgendaRowProps {
  appointment: DoctorAgendaAppointmentDto;
  onOpen: (appointmentId: Appointment['id']) => void;
}
