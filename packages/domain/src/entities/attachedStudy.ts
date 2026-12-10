import type { PreConsultation } from './preConsultation.ts';

export enum StudyType {
  ChestXray = 'chest_xray'
}

export interface AttachedStudy {
  id: string;

  preConsultationId: PreConsultation['id'];

  type: StudyType;

  studyDate: string;

  mimeType: string;

  sizeBytes: number;

  createdAt: string;
}

export interface AttachedStudyForPatientDto {
  id: AttachedStudy['id'];

  type: AttachedStudy['type'];

  studyDate: AttachedStudy['studyDate'];
}
