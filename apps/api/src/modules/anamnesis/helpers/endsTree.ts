import type { QuestionTreeGraph, TreeNode } from '../types.ts';

export const endsTree = (tree: QuestionTreeGraph, nextNodeId: TreeNode['id'] | null) =>
  nextNodeId === null || !tree.has(nextNodeId);
