import type { AttachedStudyForDoctorDto } from '@clinai/domain';

export interface StudyCardProps {
  study: AttachedStudyForDoctorDto;

  onView: (study: AttachedStudyForDoctorDto) => void;
}
