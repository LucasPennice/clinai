import type { AttachedStudyForDoctorDto } from '@clinai/domain';

export interface StudiesColumnProps {
  studies: AttachedStudyForDoctorDto[];

  onViewStudy: (study: AttachedStudyForDoctorDto) => void;
}
