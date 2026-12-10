import { AnamnesisMessageKind, AnamnesisMessageSender } from '@clinai/domain';
import type { StoredMessage } from '../types.ts';

export const findCurrentQuestionNodeId = (messages: StoredMessage[]) => {
  const lastTreeQuestion = messages.findLast(
    (message) =>
      message.kind === AnamnesisMessageKind.Question &&
      message.sender === AnamnesisMessageSender.Tree
  );

  if (!lastTreeQuestion?.questionNodeId) return null;

  const isAnswered = messages.some(
    (message) =>
      message.kind === AnamnesisMessageKind.Answer && message.order > lastTreeQuestion.order
  );

  return isAnswered ? null : lastTreeQuestion.questionNodeId;
};
