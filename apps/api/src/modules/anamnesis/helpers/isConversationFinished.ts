import { AnamnesisMessageKind } from '@clinai/domain';
import type { StoredMessage } from '../types.ts';

export const isConversationFinished = (messages: StoredMessage[]) =>
  messages.some((message) => message.kind === AnamnesisMessageKind.ClosingNotice);
