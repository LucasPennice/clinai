import type { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import type { Appointment } from '@clinai/domain';

export interface LeaveGuardProps {
  isAskingToLeave: boolean;

  onUnsavedChangesChange: (hasUnsavedChanges: boolean) => void;

  onStay: () => void;

  onLeave: () => void;
}

export interface DoctorDiagnosisProps {
  onSelectSection: (section: WorkspaceSection) => void;

  appointmentId: Appointment['id'];

  onBack: () => void;

  leaveGuard: LeaveGuardProps;

  onViewAiAnalysis: () => void;

  onDone: () => void;
}
