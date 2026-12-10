import type { AgendaFilter } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { appointmentKeys } from './appointmentKeys';

const AGENDA_REFRESH_INTERVAL_MS = 60_000;

const refreshEveryMinute = () => AGENDA_REFRESH_INTERVAL_MS;

export function useDoctorAgendaQuery(date: string, filter: AgendaFilter) {
  const { data, isLoading, isError } = useQuery({
    queryKey: appointmentKeys.agenda(date, filter),
    queryFn: () => apiClient.services.appointments.getAgenda({ date, filter }),
    refetchInterval: refreshEveryMinute
  });

  return { agenda: data, isLoading, isError };
}
