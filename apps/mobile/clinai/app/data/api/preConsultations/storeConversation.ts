import type { AnamnesisConversationDto } from '@clinai/domain';
import { queryClient } from '@mobile/data/api/query/queryClient';
import { preConsultationKeys } from './preConsultationKeys';

export const storeConversation = (conversation: AnamnesisConversationDto) => {
  queryClient.setQueryData(
    preConsultationKeys.conversation(conversation.preConsultationId),
    conversation
  );
  void queryClient.invalidateQueries({ queryKey: preConsultationKeys.mine() });
};
