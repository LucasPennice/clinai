import { StudyFormat } from '@clinai/domain';
import type { FileSource } from '@mobile/data/device/FileSource';
import { pickFile } from '@mobile/data/device/pickFile';
import type { PickStudyFileResult } from '@mobile/features/PatientStudies/_Types/PickStudyFileResult';

export const pickStudyFile = async (source: FileSource): Promise<PickStudyFileResult> => {
  const { file, isPermissionDenied } = await pickFile(source, Object.values(StudyFormat));

  return {
    isPermissionDenied,
    file: file && {
      uri: file.uri,
      name: file.name,
      mimeType: file.mimeType ?? StudyFormat.Jpg,
      sizeBytes: file.sizeBytes,
      webFile: file.webFile
    }
  };
};
