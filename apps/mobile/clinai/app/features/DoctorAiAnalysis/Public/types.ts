import type { Appointment } from '@clinai/domain';

export interface DoctorAiAnalysisProps {
  appointmentId: Appointment['id'];

  onBack: () => void;

  onDone: () => void;
}
