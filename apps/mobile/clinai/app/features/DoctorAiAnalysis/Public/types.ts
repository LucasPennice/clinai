import type { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import type { Appointment } from '@clinai/domain';

export interface DoctorAiAnalysisProps {
  onSelectSection: (section: WorkspaceSection) => void;

  appointmentId: Appointment['id'];

  onBack: () => void;

  onDone: () => void;
}
