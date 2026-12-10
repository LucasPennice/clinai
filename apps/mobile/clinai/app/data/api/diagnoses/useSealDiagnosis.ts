import type { Appointment } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useMutation } from '@mobile/data/api/useMutation';
import { storeDiagnosis } from './storeDiagnosis';

const sealDiagnosis = async (appointmentId: Appointment['id']) => {
  const appointmentDiagnosis = await apiClient.services.diagnoses.seal(appointmentId);
  storeDiagnosis(appointmentDiagnosis);

  return appointmentDiagnosis;
};

export function useSealDiagnosis() {
  return useMutation({ mutationFn: sealDiagnosis });
}
