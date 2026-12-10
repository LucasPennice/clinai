import type { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import type { Appointment } from '@clinai/domain';

export interface DoctorAgendaProps {
  onSelectSection: (section: WorkspaceSection) => void;

  onOpenAppointment: (appointmentId: Appointment['id']) => void;
}
