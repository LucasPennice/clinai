import type { AttachedStudyForPatientDto } from '@clinai/domain';

export interface StudiesRowProps {
  studies: AttachedStudyForPatientDto[];
  isEditable: boolean;
  onChange: () => void;
}
