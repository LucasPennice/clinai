import type { AttachedStudyForDoctorDto } from '@clinai/domain';

export interface SealedFindingProps {
  study: AttachedStudyForDoctorDto;

  text: string | null;
}
