import type { AttachedStudyForDoctorDto } from '@clinai/domain';

export interface StudyViewerProps {
  study: AttachedStudyForDoctorDto;

  onClose: () => void;
}
