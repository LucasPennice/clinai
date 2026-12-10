import type { Appointment } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { appointmentKeys } from './appointmentKeys';

export function useAppointmentRecordQuery(appointmentId: Appointment['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: appointmentKeys.record(appointmentId),
    queryFn: () => apiClient.services.appointments.getRecord(appointmentId)
  });

  return { record: data, isLoading, isError };
}
