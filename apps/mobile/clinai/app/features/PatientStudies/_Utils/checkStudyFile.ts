import { MAX_STUDY_FILE_SIZE_BYTES } from '@clinai/config';
import { AppErrorCode, StudyFormat } from '@clinai/domain';
import type { PickedStudyFile } from '@mobile/features/PatientStudies/_Types/PickedStudyFile';

const ACCEPTED_FORMATS = new Set<string>(Object.values(StudyFormat));

export const checkStudyFile = (file: PickedStudyFile) => {
  if (!ACCEPTED_FORMATS.has(file.mimeType)) return AppErrorCode.STUDY_FORMAT_NOT_ACCEPTED;

  if (file.sizeBytes !== null && file.sizeBytes > MAX_STUDY_FILE_SIZE_BYTES) {
    return AppErrorCode.STUDY_FILE_TOO_LARGE;
  }

  return null;
};
