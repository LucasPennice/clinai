import type { AnamnesisConversationDto } from '@clinai/domain';
import type { ConversationContext, QuestionTreeGraph, StoredMessage } from '../types.ts';
import { acceptsTextFor } from './acceptsTextFor.ts';
import { countLongestRemainingPath } from './countLongestRemainingPath.ts';
import { countTreeAnswers } from './countTreeAnswers.ts';
import { findCurrentQuestionNodeId } from './findCurrentQuestionNodeId.ts';
import { isConversationFinished } from './isConversationFinished.ts';
import { toTreeNodeQuestion } from './toTreeNodeQuestion.ts';

export const toConversationDto = (
  context: ConversationContext,
  messages: StoredMessage[],
  tree: QuestionTreeGraph
): AnamnesisConversationDto => {
  const currentNodeId = findCurrentQuestionNodeId(messages);
  const currentNode = currentNodeId ? tree.get(currentNodeId) : undefined;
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
    currentQuestion: currentNode ? toTreeNodeQuestion(currentNode) : null,
    pendingFollowUp: null,
    progress: { answered, total: answered + countLongestRemainingPath(tree, currentNodeId) },
    acceptsText: !context.isClosed && acceptsTextFor(currentNode),
    isUrgent: context.isUrgent,
    isFinished: isConversationFinished(messages),
    isClosed: context.isClosed
  };
};
