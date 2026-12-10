import {
  AiFollowUpStatus,
  type PendingAiFollowUpDto,
  PendingAiFollowUpStatus
} from '@clinai/domain';
import type { StoredFollowUp } from '../types.ts';

export const toPendingFollowUp = (followUp: StoredFollowUp): PendingAiFollowUpDto | null => {
  if (followUp.status === AiFollowUpStatus.Generating) {
    return { nodeId: followUp.questionNodeId, status: PendingAiFollowUpStatus.Generating };
  }

  if (followUp.status === AiFollowUpStatus.Failed) {
    return { nodeId: followUp.questionNodeId, status: PendingAiFollowUpStatus.Failed };
  }

  return null;
};
