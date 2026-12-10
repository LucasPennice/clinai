import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { refreshStudies } from './refreshStudies';
import type { RemoveStudyVariables } from './types';

const removeStudy = async ({ preConsultationId, studyId }: RemoveStudyVariables) => {
  await apiClient.services.studies.remove(preConsultationId, studyId);
  await refreshStudies(preConsultationId);
};

export function useRemoveStudy() {
  return useMutation({ mutationFn: removeStudy });
}
