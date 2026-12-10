import type { Appointment } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { appointmentKeys } from './appointmentKeys';

export function useAppointmentHceHistoryQuery(appointmentId: Appointment['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: appointmentKeys.hceHistory(appointmentId),
    queryFn: () => apiClient.services.appointments.getHceHistory(appointmentId)
  });

  return { hceHistory: data, isLoading, isError };
}
