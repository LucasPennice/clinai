import type { PreConsultation } from '@clinai/domain';
import { preConsultationKeys } from '@mobile/data/api/preConsultations/preConsultationKeys';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { studyKeys } from './studyKeys';

export const refreshStudies = (preConsultationId: PreConsultation['id']) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: studyKeys.list(preConsultationId) }),
    queryClient.invalidateQueries({ queryKey: preConsultationKeys.summary(preConsultationId) })
  ]);
