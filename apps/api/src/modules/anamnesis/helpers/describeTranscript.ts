import { AnamnesisMessageKind } from '@clinai/domain';
import type { StoredMessage } from '../types.ts';

const LABELS: Partial<Record<AnamnesisMessageKind, string>> = {
  [AnamnesisMessageKind.Question]: 'Pregunta',
  [AnamnesisMessageKind.Answer]: 'Respuesta',
  [AnamnesisMessageKind.FollowUpQuestion]: 'Repregunta',
  [AnamnesisMessageKind.FollowUpAnswer]: 'Respuesta a la repregunta'
};

export const describeTranscript = (messages: StoredMessage[]) =>
  messages
    .flatMap((message) => {
      const label = LABELS[message.kind];

      return label ? [`${label}: ${message.text}`] : [];
    })
    .join('\n');
