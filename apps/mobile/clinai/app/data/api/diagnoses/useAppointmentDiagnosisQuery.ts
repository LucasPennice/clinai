import type { Appointment } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { diagnosisKeys } from './diagnosisKeys';

export function useAppointmentDiagnosisQuery(appointmentId: Appointment['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: diagnosisKeys.byAppointment(appointmentId),
    queryFn: () => apiClient.services.diagnoses.get(appointmentId)
  });

  return { appointmentDiagnosis: data, isLoading, isError };
}
