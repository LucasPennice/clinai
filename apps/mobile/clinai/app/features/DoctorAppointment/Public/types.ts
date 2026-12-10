import type { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import type { Appointment } from '@clinai/domain';

export interface DoctorAppointmentProps {
  onSelectSection: (section: WorkspaceSection) => void;

  appointmentId: Appointment['id'];
  onBack: () => void;

  onRegisterDiagnosis: () => void;
}
