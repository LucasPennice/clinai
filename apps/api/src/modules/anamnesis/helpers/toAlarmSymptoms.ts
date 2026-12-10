import { AnamnesisMessageKind, type SummaryAlarmSymptom } from '@clinai/domain';
import type { StoredMessage } from '../types.ts';

const QUESTION_KINDS = new Set([
  AnamnesisMessageKind.Question,
  AnamnesisMessageKind.FollowUpQuestion
]);

export const toAlarmSymptoms = (messages: StoredMessage[]): SummaryAlarmSymptom[] =>
  messages.flatMap((message, index) => {
    if (!message.alarmSource) return [];

    const question = messages
      .slice(0, index)
      .findLast((candidate) => QUESTION_KINDS.has(candidate.kind));

    return [
      {
        description: question ? `${question.text} ${message.text}` : message.text,
        source: message.alarmSource
      }
    ];
  });
