import type { PreConsultation } from './preConsultation.ts';

export enum StudyType {
  ChestXray = 'chest_xray',
  OtherXray = 'other_xray',
  LabAnalysis = 'lab_analysis',
  OtherReport = 'other_report'
}

export enum StudyFormat {
  Jpg = 'image/jpeg',
  Png = 'image/png',
  Pdf = 'application/pdf'
}

export interface AttachedStudy {
  id: string;

  preConsultationId: PreConsultation['id'];

  type: StudyType;

  studyDate: string;

  mimeType: StudyFormat;

  sizeBytes: number;

  createdAt: string;

  deletedAt: string | null;
}

export interface AttachedStudyForPatientDto {
  id: AttachedStudy['id'];

  type: AttachedStudy['type'];

  studyDate: AttachedStudy['studyDate'];

  mimeType: AttachedStudy['mimeType'];

  sizeBytes: AttachedStudy['sizeBytes'];
}
