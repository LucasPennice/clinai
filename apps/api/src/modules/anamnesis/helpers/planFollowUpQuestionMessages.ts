import { AnamnesisMessageKind, AnamnesisMessageSender } from '@clinai/domain';
import type { FollowUpOutput, NewMessage, StoredFollowUp } from '../types.ts';
import { urgentNoticeMessage } from './urgentNoticeMessage.ts';

export const planFollowUpQuestionMessages = (
  followUp: StoredFollowUp,
  output: FollowUpOutput,
  becomesUrgent: boolean
): NewMessage[] => {
  const question: NewMessage = {
    sender: AnamnesisMessageSender.Ai,
    kind: AnamnesisMessageKind.FollowUpQuestion,
    text: output.question,
    questionNodeId: followUp.questionNodeId,
    clientMessageId: null
  };

  return becomesUrgent ? [urgentNoticeMessage, question] : [question];
};
