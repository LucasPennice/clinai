import type { PickedStudyFile } from './PickedStudyFile';

export interface PickStudyFileResult {
  file: PickedStudyFile | null;
  isPermissionDenied: boolean;
}
