import type { PatientSummaryDto } from '@clinai/domain';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { preConsultationKeys } from './preConsultationKeys';

export const storeSummary = (summary: PatientSummaryDto) => {
  queryClient.setQueryData(preConsultationKeys.summary(summary.preConsultationId), summary);
  void queryClient.invalidateQueries({ queryKey: preConsultationKeys.mine() });
};
