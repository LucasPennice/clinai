import type { AnamnesisAnswerRequest } from '@clinai/api';

export type AnswerDraft = AnamnesisAnswerRequest extends infer TRequest
  ? TRequest extends AnamnesisAnswerRequest
    ? Omit<TRequest, 'clientMessageId'>
    : never
  : never;
