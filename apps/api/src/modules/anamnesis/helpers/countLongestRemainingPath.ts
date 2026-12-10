import type { QuestionTreeGraph, TreeNode } from '../types.ts';
import { nextNodeIdsOf } from './nextNodeIdsOf.ts';

export const countLongestRemainingPath = (
  tree: QuestionTreeGraph,
  nodeId: TreeNode['id'] | null
) => {
  const lengths = new Map<TreeNode['id'], number>();

  const lengthFrom = (id: TreeNode['id'] | null): number => {
    const node = id ? tree.get(id) : undefined;

    if (!node) return 0;

    const known = lengths.get(node.id);

    if (known !== undefined) return known;

    const length = 1 + Math.max(0, ...nextNodeIdsOf(node).map(lengthFrom));
    lengths.set(node.id, length);

    return length;
  };

  return lengthFrom(nodeId);
};
