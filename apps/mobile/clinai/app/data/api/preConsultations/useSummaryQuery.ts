import type { PreConsultation } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { isSummaryInProgress } from './isSummaryInProgress';
import { preConsultationKeys } from './preConsultationKeys';

const SUMMARY_POLL_INTERVAL_MS = 3_000;

export function useSummaryQuery(preConsultationId: PreConsultation['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: preConsultationKeys.summary(preConsultationId),
    queryFn: () => apiClient.services.preConsultations.getSummary(preConsultationId),
    refetchInterval: (summary) => (isSummaryInProgress(summary) ? SUMMARY_POLL_INTERVAL_MS : false)
  });

  return { summary: data, isLoading, isError };
}
