import { CurrentQuestionKind, type TreeNodeQuestionDto } from '@clinai/domain';
import type { TreeNode } from '../types.ts';

export const toTreeNodeQuestion = (node: TreeNode): TreeNodeQuestionDto => ({
  kind: CurrentQuestionKind.TreeNode,
  nodeId: node.id,
  type: node.type,
  text: node.text,
  options: node.options.map((option) => ({
    id: option.id,
    text: option.text,
    isExclusive: option.isExclusive,
    isOther: option.isOther
  }))
});
