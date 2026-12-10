import { AnamnesisMessageKind, AnamnesisMessageSender } from '@clinai/domain';
import { closingNotice } from '@backend/utils/anamnesis/closingNotice.ts';
import type { NewMessage, QuestionTreeGraph, TreeNode } from '../types.ts';

export const planNextStep = (
  tree: QuestionTreeGraph,
  nextNodeId: TreeNode['id'] | null
): NewMessage => {
  const nextNode = nextNodeId ? tree.get(nextNodeId) : undefined;

  if (!nextNode) {
    return {
      sender: AnamnesisMessageSender.Tree,
      kind: AnamnesisMessageKind.ClosingNotice,
      text: closingNotice,
      questionNodeId: null,
      clientMessageId: null
    };
  }

  return {
    sender: AnamnesisMessageSender.Tree,
    kind: AnamnesisMessageKind.Question,
    text: nextNode.text,
    questionNodeId: nextNode.id,
    clientMessageId: null
  };
};
