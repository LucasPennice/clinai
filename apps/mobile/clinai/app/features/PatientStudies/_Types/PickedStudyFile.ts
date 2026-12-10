import type { StudyFilePart } from '@mobile/data/api/studies/types';

export interface PickedStudyFile extends StudyFilePart {
  sizeBytes: number | null;
}
