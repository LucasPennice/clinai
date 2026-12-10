import { type AiFollowUpQuestionDto, CurrentQuestionKind } from '@clinai/domain';
import type { AskedFollowUp } from '../types.ts';

export const toFollowUpQuestion = (followUp: AskedFollowUp): AiFollowUpQuestionDto => ({
  kind: CurrentQuestionKind.AiFollowUp,
  followUpId: followUp.id,
  nodeId: followUp.questionNodeId,
  text: followUp.question,
  options: followUp.options
});
