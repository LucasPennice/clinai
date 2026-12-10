import type { Appointment, AttachedStudyForDoctorDto, DiagnosisDto } from '@clinai/domain';
import type { LeaveGuardProps } from '@mobile/features/DoctorDiagnosis/Public/types';

export interface DiagnosisEditorProps {
  appointmentId: Appointment['id'];

  saved: DiagnosisDto | null;

  studies: AttachedStudyForDoctorDto[];

  leaveGuard: LeaveGuardProps;

  onSealed: () => void;
}
