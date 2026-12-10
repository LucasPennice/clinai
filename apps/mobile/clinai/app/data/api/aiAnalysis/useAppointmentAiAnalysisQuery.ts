import type { Appointment } from '@clinai/domain';
import { apiClient } from '@mobile/data/api/client/apiClient';
import { useQuery } from '@mobile/data/api/useQuery';
import { aiAnalysisKeys } from './aiAnalysisKeys';
import { isAiAnalysisProcessing } from './isAiAnalysisProcessing';

const PROCESSING_REFRESH_MS = 5000;

export function useAppointmentAiAnalysisQuery(appointmentId: Appointment['id']) {
  const { data, isLoading, isError } = useQuery({
    queryKey: aiAnalysisKeys.byAppointment(appointmentId),
    queryFn: () => apiClient.services.aiAnalysis.get(appointmentId),
    refetchInterval: (analysis) =>
      analysis && isAiAnalysisProcessing(analysis) ? PROCESSING_REFRESH_MS : false
  });

  return { aiAnalysis: data, isLoading, isError };
}
