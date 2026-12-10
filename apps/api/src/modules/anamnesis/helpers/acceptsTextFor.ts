import { QuestionNodeType } from '@clinai/domain';
import type { TreeNode } from '../types.ts';

export const acceptsTextFor = (node: TreeNode | undefined) =>
  node !== undefined &&
  (node.type === QuestionNodeType.Open || node.options.some((option) => option.isOther));
