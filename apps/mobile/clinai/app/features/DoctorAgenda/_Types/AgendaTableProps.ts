import type { Appointment, DoctorAgendaAppointmentDto } from '@clinai/domain';

export interface AgendaTableProps {
  appointments: DoctorAgendaAppointmentDto[];
  onOpenAppointment: (appointmentId: Appointment['id']) => void;
}
