import type { Appointment } from '@clinai/domain';

export interface DoctorAppointmentProps {
  appointmentId: Appointment['id'];
  onBack: () => void;

  onRegisterDiagnosis: () => void;
}
