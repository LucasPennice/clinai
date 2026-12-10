import { type AnamnesisMessageDto, AnamnesisMessageKind } from '@clinai/domain';
import { MessageTone } from '@mobile/features/PatientConversation/_Constants/MessageTone';

const TONE_BY_KIND: Record<AnamnesisMessageKind, MessageTone> = {
  [AnamnesisMessageKind.Question]: MessageTone.Question,
  [AnamnesisMessageKind.FollowUpQuestion]: MessageTone.AiQuestion,
  [AnamnesisMessageKind.Answer]: MessageTone.Answer,
  [AnamnesisMessageKind.FollowUpAnswer]: MessageTone.Answer,
  [AnamnesisMessageKind.UrgentCareNotice]: MessageTone.Urgent,
  [AnamnesisMessageKind.ClosingNotice]: MessageTone.Closing
};

export const getMessageTone = (message: AnamnesisMessageDto) => TONE_BY_KIND[message.kind];
