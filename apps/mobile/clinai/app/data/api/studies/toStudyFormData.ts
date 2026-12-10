import { UPLOAD_STUDY_FILE_FIELD, type UploadStudyFields } from '@clinai/api';
import type { StudyFilePart } from './types';

export const toStudyFormData = (fields: UploadStudyFields, file: StudyFilePart) => {
  const formData = new FormData();

  formData.append('studyId', fields.studyId);
  formData.append('type', fields.type);
  formData.append('studyDate', fields.studyDate);
  formData.append(
    UPLOAD_STUDY_FILE_FIELD,
    file.webFile ?? { uri: file.uri, name: file.name, type: file.mimeType }
  );

  return formData;
};
