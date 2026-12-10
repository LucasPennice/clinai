import { AnamnesisMessageKind, AnamnesisMessageSender } from '@clinai/domain';
import { urgentCareNotice } from '@backend/utils/anamnesis/urgentCareNotice.ts';
import type { NewMessage } from '../types.ts';

export const urgentNoticeMessage: NewMessage = {
  sender: AnamnesisMessageSender.Tree,
  kind: AnamnesisMessageKind.UrgentCareNotice,
  text: urgentCareNotice,
  questionNodeId: null,
  clientMessageId: null
};
