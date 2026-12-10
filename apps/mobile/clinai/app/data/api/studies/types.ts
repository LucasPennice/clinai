import type { UploadProgressEvent, UploadStudyFields } from '@clinai/api';
import type { AttachedStudy, PreConsultation } from '@clinai/domain';

export interface StudyFilePart {
  uri: string;
  name: string;
  mimeType: string;
  webFile?: Blob;
}

export interface UploadStudyVariables {
  preConsultationId: PreConsultation['id'];
  fields: UploadStudyFields;
  file: StudyFilePart;
  onProgress: (event: UploadProgressEvent) => void;
}

export interface RemoveStudyVariables {
  preConsultationId: PreConsultation['id'];
  studyId: AttachedStudy['id'];
}
