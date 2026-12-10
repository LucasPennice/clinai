import type { Appointment } from '@clinai/domain';

export interface LeaveGuardProps {
  isAskingToLeave: boolean;

  onUnsavedChangesChange: (hasUnsavedChanges: boolean) => void;

  onStay: () => void;

  onLeave: () => void;
}

export interface DoctorDiagnosisProps {
  appointmentId: Appointment['id'];

  onBack: () => void;

  leaveGuard: LeaveGuardProps;

  onViewAiAnalysis: () => void;

  onDone: () => void;
}
