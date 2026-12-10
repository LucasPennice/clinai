import { AnamnesisMessageKind, AnamnesisMessageSender, UrgencySource } from '@clinai/domain';
import type { NewMessage, QuestionTreeGraph, ResolvedAnswer, TreeNode } from '../types.ts';
import { planNextStep } from './planNextStep.ts';
import { urgentNoticeMessage } from './urgentNoticeMessage.ts';

export const planAnswerMessages = (props: {
  tree: QuestionTreeGraph;
  node: TreeNode;
  resolved: ResolvedAnswer;
  clientMessageId: string;
  becomesUrgent: boolean;
  followsUp: boolean;
}): NewMessage[] => {
  const { tree, node, resolved, clientMessageId, becomesUrgent, followsUp } = props;

  const answer: NewMessage = {
    sender: AnamnesisMessageSender.Patient,
    kind: AnamnesisMessageKind.Answer,
    text: resolved.text,
    ...(resolved.isAlarm ? { alarmSource: UrgencySource.Tree } : {}),
    questionNodeId: node.id,
    clientMessageId
  };

  return [
    answer,
    ...(becomesUrgent ? [urgentNoticeMessage] : []),
    ...(followsUp ? [] : [planNextStep(tree, resolved.nextNodeId)])
  ];
};
