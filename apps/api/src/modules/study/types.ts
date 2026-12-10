import type {
  AiImageInterpretationStatus,
  AttachedStudy,
  PreConsultation,
  StudyFormat,
  StudyType
} from '@clinai/domain';

export interface StudyUpload {
  studyId: AttachedStudy['id'];
  preConsultationId: PreConsultation['id'];
  type: StudyType;
  studyDate: string;
  content: Buffer;
}

export interface NewAttachedStudy {
  id: AttachedStudy['id'];
  preConsultationId: PreConsultation['id'];
  type: StudyType;
  studyDate: string;
  mimeType: StudyFormat;
  sizeBytes: number;
  storageKey: string;
  interpretationStatus: AiImageInterpretationStatus;
}

export interface StoredStudy {
  id: AttachedStudy['id'];
  preConsultationId: PreConsultation['id'];
  storageKey: string;
  deletedAt: Date | null;
}
