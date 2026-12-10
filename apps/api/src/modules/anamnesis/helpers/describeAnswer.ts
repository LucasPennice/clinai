import { QuestionNodeType } from '@clinai/domain';
import type { ResolvedAnswer, TreeAnswer, TreeNode } from '../types.ts';
import { describeChoice } from './describeChoice.ts';
import { selectedOptionsOf } from './selectedOptionsOf.ts';

export const describeAnswer = (node: TreeNode, answer: TreeAnswer): ResolvedAnswer => {
  const selected = selectedOptionsOf(node, answer);
  const isAlarm = selected.some((option) => option.isAlarmSymptom);

  if (answer.type === QuestionNodeType.Open) {
    return { text: answer.text, nextNodeId: node.nextNodeId, isAlarm };
  }

  if (answer.type === QuestionNodeType.Scale) {
    return { text: String(answer.value), nextNodeId: node.nextNodeId, isAlarm };
  }

  const text = describeChoice(selected, answer.otherText);

  if (answer.type === QuestionNodeType.SingleChoice) {
    return { text, nextNodeId: selected[0]?.nextNodeId ?? null, isAlarm };
  }

  return { text, nextNodeId: node.nextNodeId, isAlarm };
};
