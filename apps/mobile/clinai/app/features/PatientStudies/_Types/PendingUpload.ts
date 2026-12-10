import type { StudyType } from '@clinai/domain';

export interface PendingUpload {
  type: StudyType;
  percent: number;
}
