import type { Appointment } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { appointmentKeys } from './appointmentKeys';

export function useAppointmentQuery(appointmentId: Appointment['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: appointmentKeys.detail(appointmentId),
    queryFn: () => apiClient.services.appointments.getById(appointmentId)
  });

  return { detail: data, isLoading, isError };
}
