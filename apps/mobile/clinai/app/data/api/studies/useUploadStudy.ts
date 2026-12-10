import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { refreshStudies } from './refreshStudies';
import { toStudyFormData } from './toStudyFormData';
import type { UploadStudyVariables } from './types';

const uploadStudy = async ({
  preConsultationId,
  fields,
  file,
  onProgress
}: UploadStudyVariables) => {
  const study = await apiClient.services.studies.upload(
    preConsultationId,
    toStudyFormData(fields, file),
    { onUploadProgress: onProgress }
  );

  await refreshStudies(preConsultationId);

  return study;
};

export function useUploadStudy() {
  return useMutation({ mutationFn: uploadStudy });
}
