import { AiFollowUpStatus } from '@clinai/domain';
import type { AskedFollowUp, StoredFollowUp } from '../types.ts';

export const asAskedFollowUp = (followUp: StoredFollowUp | null): AskedFollowUp | null =>
  followUp?.status === AiFollowUpStatus.Asked &&
  followUp.question !== null &&
  followUp.options !== null
    ? { ...followUp, question: followUp.question, options: followUp.options }
    : null;
