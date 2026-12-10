import type { Appointment } from '@clinai/domain';

export interface DoctorAgendaProps {
  onOpenAppointment: (appointmentId: Appointment['id']) => void;
}
