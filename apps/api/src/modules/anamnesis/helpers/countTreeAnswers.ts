import { AnamnesisMessageKind, AnamnesisMessageSender } from '@clinai/domain';
import type { StoredMessage } from '../types.ts';

export const countTreeAnswers = (messages: StoredMessage[]) =>
  messages.filter(
    (message) =>
      message.kind === AnamnesisMessageKind.Answer &&
      message.sender === AnamnesisMessageSender.Patient &&
      message.questionNodeId !== null
  ).length;
