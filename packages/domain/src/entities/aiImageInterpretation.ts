import type { AttachedStudy } from './attachedStudy.ts';

export enum AiImageInterpretationStatus {
  Pending = 'pending',
  Completed = 'completed',
  Failed = 'failed',
  Unsupported = 'unsupported'
}

export interface AiImageInterpretation {
  id: string;

  attachedStudyId: AttachedStudy['id'];

  status: AiImageInterpretationStatus;

  model: string;

  modelVersion: string;

  interpretation: string | null;

  createdAt: string;
}
