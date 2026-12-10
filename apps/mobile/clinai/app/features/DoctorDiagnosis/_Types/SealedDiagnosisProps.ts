import type { AttachedStudyForDoctorDto, DiagnosisDto } from '@clinai/domain';

export interface SealedDiagnosisProps {
  diagnosis: DiagnosisDto;

  studies: AttachedStudyForDoctorDto[];

  onViewAiAnalysis: () => void;
}
