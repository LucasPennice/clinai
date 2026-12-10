import { QuestionNodeType } from '@clinai/domain';
import type { TreeAnswer, TreeNode } from '../types.ts';

export const selectedOptionsOf = (node: TreeNode, answer: TreeAnswer) => {
  if (answer.type === QuestionNodeType.SingleChoice) {
    return node.options.filter((option) => option.id === answer.optionId);
  }

  if (answer.type === QuestionNodeType.MultipleSelection) {
    return node.options.filter((option) => answer.optionIds.includes(option.id));
  }

  return [];
};
