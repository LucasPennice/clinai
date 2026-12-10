import type { AnamnesisConversationDto } from '@clinai/domain';
import type {
  ConversationContext,
  QuestionTreeGraph,
  StoredFollowUp,
  StoredMessage
} from '../types.ts';
import { acceptsTextFor } from './acceptsTextFor.ts';
import { asAskedFollowUp } from './asAskedFollowUp.ts';
import { countLongestRemainingPath } from './countLongestRemainingPath.ts';
import { countTreeAnswers } from './countTreeAnswers.ts';
import { findCurrentQuestionNodeId } from './findCurrentQuestionNodeId.ts';
import { isConversationFinished } from './isConversationFinished.ts';
import { toFollowUpQuestion } from './toFollowUpQuestion.ts';
import { toPendingFollowUp } from './toPendingFollowUp.ts';
import { toTreeNodeQuestion } from './toTreeNodeQuestion.ts';

export const toConversationDto = (props: {
  context: ConversationContext;
  messages: StoredMessage[];
  tree: QuestionTreeGraph;
  openFollowUp: StoredFollowUp | null;
}): AnamnesisConversationDto => {
  const { context, messages, tree, openFollowUp } = props;
  const askedFollowUp = asAskedFollowUp(openFollowUp);
  const currentNodeId = openFollowUp ? null : findCurrentQuestionNodeId(messages);
  const currentNode = currentNodeId ? tree.get(currentNodeId) : undefined;
  const remainingFrom = openFollowUp ? openFollowUp.resumeNodeId : currentNodeId;
  const answered = countTreeAnswers(messages);

  return {
    preConsultationId: context.preConsultationId,
    messages: messages.map((message) => ({
      id: message.id,
      order: message.order,
      sender: message.sender,
      kind: message.kind,
      text: message.text,
      createdAt: message.createdAt.toISOString()
    })),
    currentQuestion: askedFollowUp
      ? toFollowUpQuestion(askedFollowUp)
      : currentNode
        ? toTreeNodeQuestion(currentNode)
        : null,
    pendingFollowUp: openFollowUp ? toPendingFollowUp(openFollowUp) : null,
    progress: { answered, total: answered + countLongestRemainingPath(tree, remainingFrom) },
    acceptsText: !context.isClosed && (askedFollowUp !== null || acceptsTextFor(currentNode)),
    isUrgent: context.isUrgent,
    isFinished: isConversationFinished(messages),
    isClosed: context.isClosed
  };
};
