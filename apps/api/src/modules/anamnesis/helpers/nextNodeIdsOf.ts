import type { TreeNode } from '../types.ts';

export const nextNodeIdsOf = (node: TreeNode) => {
  const targets = [node.nextNodeId, ...node.options.map((option) => option.nextNodeId)];

  return [...new Set(targets.filter((target) => target !== null))];
};
