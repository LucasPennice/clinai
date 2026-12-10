import type { AttachedStudyForDoctorDto } from '@clinai/domain';

export interface FindingFieldProps {
  study: AttachedStudyForDoctorDto;

  value: string;

  editable: boolean;

  onChange: (studyId: AttachedStudyForDoctorDto['id'], text: string) => void;
}
