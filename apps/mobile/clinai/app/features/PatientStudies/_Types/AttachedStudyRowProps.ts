import type { AttachedStudy, AttachedStudyForPatientDto } from '@clinai/domain';

export interface AttachedStudyRowProps {
  study: AttachedStudyForPatientDto;
  isConfirmingRemoval: boolean;
  isRemoving: boolean;
  canRemove: boolean;
  onAskRemoval: (studyId: AttachedStudy['id']) => void;
  onKeep: () => void;
  onConfirmRemoval: (studyId: AttachedStudy['id']) => void;
}
