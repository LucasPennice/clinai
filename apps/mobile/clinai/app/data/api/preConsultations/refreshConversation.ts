import type { PreConsultation } from '@clinai/domain';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { preConsultationKeys } from './preConsultationKeys';

export const refreshConversation = (preConsultationId: PreConsultation['id']) =>
  queryClient.invalidateQueries({
    queryKey: preConsultationKeys.conversation(preConsultationId)
  });
