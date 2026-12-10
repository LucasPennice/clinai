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

export interface StudyContentTarget extends StoredStudy {
  mimeType: AttachedStudy['mimeType'];
  sizeBytes: AttachedStudy['sizeBytes'];
  doctorId: string;
  patientId: string;
}

export interface StudyForAnalysis {
  id: AttachedStudy['id'];
  type: StudyType;
  mimeType: StudyFormat;
  storageKey: string;
}

export interface AnalysisResult {
  status: AiImageInterpretationStatus;
  model: string | null;
  modelVersion: string | null;
  interpretation: string | null;
}

export type RecordedAnalysis =
  { isDiscarded: true; status: null } | { isDiscarded: false; status: AiImageInterpretationStatus };
