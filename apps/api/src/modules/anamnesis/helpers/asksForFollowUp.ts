import { QuestionNodeType } from '@clinai/domain';
import type { TreeAnswer } from '../types.ts';

export const asksForFollowUp = (answer: TreeAnswer) =>
  (answer.type === QuestionNodeType.SingleChoice ||
    answer.type === QuestionNodeType.MultipleSelection) &&
  answer.otherText !== undefined;
