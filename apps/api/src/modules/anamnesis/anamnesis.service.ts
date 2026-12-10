import type { AnamnesisAnswerRequest } from '@clinai/api';
import type { Transaction } from '@backend/infra/db.ts';
import { anamnesisChecker } from './anamnesis.checker.ts';
import { anamnesisRepository } from './anamnesis.repository.ts';
import { describeAnswer } from './helpers/describeAnswer.ts';
import { findCurrentQuestionNodeId } from './helpers/findCurrentQuestionNodeId.ts';
import { isConversationFinished } from './helpers/isConversationFinished.ts';
import { planAnswerMessages } from './helpers/planAnswerMessages.ts';
import { toConversationDto } from './helpers/toConversationDto.ts';
import type { ConversationContext, RecordedAnswer } from './types.ts';

const getConversation = async (context: ConversationContext) => {
  const [messages, tree] = await Promise.all([
    anamnesisRepository.listMessages(context.preConsultationId),
    anamnesisRepository.loadTree(context.questionTreeId)
  ]);

  return toConversationDto(context, messages, tree);
};

const recordAnswer = async (
  context: ConversationContext,
  request: AnamnesisAnswerRequest,
  transaction: Transaction
): Promise<RecordedAnswer> => {
  await anamnesisRepository.lockConversation(context.preConsultationId, transaction);
  const messages = await anamnesisRepository.listMessages(context.preConsultationId, transaction);

  if (messages.some((message) => message.clientMessageId === request.clientMessageId)) {
    return { isFinished: isConversationFinished(messages), becameUrgent: false };
  }

  anamnesisChecker.checkConversationOpenOrThrow(context.isClosed);
  const answer = anamnesisChecker.checkTreeAnswerOrThrow(request);
  const tree = await anamnesisRepository.loadTree(context.questionTreeId, transaction);
  const currentNodeId = findCurrentQuestionNodeId(messages);
  const node = anamnesisChecker.checkCurrentNodeOrThrow(
    currentNodeId ? tree.get(currentNodeId) : undefined,
    answer
  );
  anamnesisChecker.checkAnswerFitsNodeOrThrow(node, answer);

  const resolved = describeAnswer(node, answer);
  const becameUrgent = resolved.isAlarm && !context.isUrgent;
  const planned = planAnswerMessages({
    tree,
    node,
    resolved,
    clientMessageId: answer.clientMessageId,
    becomesUrgent: becameUrgent
  });
  const lastOrder = messages.at(-1)?.order ?? 0;

  await anamnesisRepository.appendMessages(
    context.preConsultationId,
    lastOrder + 1,
    planned,
    transaction
  );

  return {
    isFinished: resolved.nextNodeId === null || !tree.has(resolved.nextNodeId),
    becameUrgent
  };
};

export const anamnesisService = {
  askInitialQuestion: anamnesisRepository.askInitialQuestion,
  getConversation,
  recordAnswer
};
