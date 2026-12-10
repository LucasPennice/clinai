import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { storeDiagnosis } from './storeDiagnosis';
import type { SaveDiagnosisDraftVariables } from './types';

const saveDiagnosisDraft = async ({ appointmentId, draft }: SaveDiagnosisDraftVariables) => {
  const appointmentDiagnosis = await apiClient.services.diagnoses.saveDraft(appointmentId, draft);
  storeDiagnosis(appointmentDiagnosis);

  return appointmentDiagnosis;
};

export function useSaveDiagnosisDraft() {
  return useMutation({ mutationFn: saveDiagnosisDraft });
}
