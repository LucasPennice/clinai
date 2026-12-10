import type { Appointment } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { appointmentKeys } from './appointmentKeys';

export function useAppointmentConversationQuery(
  appointmentId: Appointment['id'],
  isEnabled: boolean
) {
  const { data, isLoading, isError } = useQuery({
    queryKey: appointmentKeys.conversation(appointmentId),
    queryFn: () => apiClient.services.appointments.getConversation(appointmentId),
    enabled: isEnabled
  });

  return { conversation: data, isLoading, isError };
}
