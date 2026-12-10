import { AnamnesisMessageKind, AnamnesisMessageSender } from '@clinai/domain';
import { closingNotice } from '@backend/utils/anamnesis/closingNotice.ts';
import { urgentCareNotice } from '@backend/utils/anamnesis/urgentCareNotice.ts';
import type { NewMessage, QuestionTreeGraph, ResolvedAnswer, TreeNode } from '../types.ts';

export const planAnswerMessages = (props: {
  tree: QuestionTreeGraph;
  node: TreeNode;
  resolved: ResolvedAnswer;
  clientMessageId: string;
  becomesUrgent: boolean;
}): NewMessage[] => {
  const { tree, node, resolved, clientMessageId, becomesUrgent } = props;
  const nextNode = resolved.nextNodeId ? tree.get(resolved.nextNodeId) : undefined;

  const answer: NewMessage = {
    sender: AnamnesisMessageSender.Patient,
    kind: AnamnesisMessageKind.Answer,
    text: resolved.text,
    questionNodeId: node.id,
    clientMessageId
  };

  const urgentNotice: NewMessage = {
    sender: AnamnesisMessageSender.Tree,
    kind: AnamnesisMessageKind.UrgentCareNotice,
    text: urgentCareNotice,
    questionNodeId: null,
    clientMessageId: null
  };

  const following: NewMessage = nextNode
    ? {
        sender: AnamnesisMessageSender.Tree,
        kind: AnamnesisMessageKind.Question,
        text: nextNode.text,
        questionNodeId: nextNode.id,
        clientMessageId: null
      }
    : {
        sender: AnamnesisMessageSender.Tree,
        kind: AnamnesisMessageKind.ClosingNotice,
        text: closingNotice,
        questionNodeId: null,
        clientMessageId: null
      };

  return becomesUrgent ? [answer, urgentNotice, following] : [answer, following];
};
