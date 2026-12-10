import type { AnamnesisAnswerRequest } from '@clinai/api';
import {
  AiFollowUpStatus,
  AnamnesisMessageKind,
  AnamnesisMessageSender,
  CurrentQuestionKind,
  type PreConsultation,
  UrgencySource
} from '@clinai/domain';
import { now } from '@backend/infra/clock.ts';
import type { Transaction } from '@backend/infra/db.ts';
import { anamnesisChecker } from './anamnesis.checker.ts';
import { anamnesisRepository } from './anamnesis.repository.ts';
import {
  FOLLOW_UP_ATTEMPT_TIMEOUT_MS,
  FOLLOW_UP_MAX_TOKENS,
  FOLLOW_UP_STALE_AFTER_MS,
  FOLLOW_UP_SYSTEM_PROMPT,
  FOLLOW_UP_TRANSIENT_RETRIES,
  followUpOutputSchema,
  MAX_FOLLOW_UPS_PER_NODE
} from './constants.ts';
import { asksForFollowUp } from './helpers/asksForFollowUp.ts';
import { buildFollowUpPrompt } from './helpers/buildFollowUpPrompt.ts';
import { describeAnswer } from './helpers/describeAnswer.ts';
import { describeTranscript } from './helpers/describeTranscript.ts';
import { endsTree } from './helpers/endsTree.ts';
import { findCurrentQuestionNodeId } from './helpers/findCurrentQuestionNodeId.ts';
import { isConversationFinished } from './helpers/isConversationFinished.ts';
import { planAnswerMessages } from './helpers/planAnswerMessages.ts';
import { planFollowUpQuestionMessages } from './helpers/planFollowUpQuestionMessages.ts';
import { planNextStep } from './helpers/planNextStep.ts';
import { toAlarmSymptoms } from './helpers/toAlarmSymptoms.ts';
import { toConversationDto } from './helpers/toConversationDto.ts';
import type {
  ClaimedRetry,
  CompletedFollowUp,
  ConversationContext,
  FollowUpAnswer,
  FollowUpOutput,
  NewMessage,
  QuestionTreeGraph,
  RecordedAnswer,
  StoredFollowUp,
  StoredMessage,
  TreeAnswer
} from './types.ts';

interface ConversationState {
  messages: StoredMessage[];
  tree: QuestionTreeGraph;
  openFollowUp: StoredFollowUp | null;
}

const nothingRecorded = (messages: StoredMessage[]): RecordedAnswer => ({
  isFinished: isConversationFinished(messages),
  becameUrgent: false,
  followUpId: null
});

const nextOrder = (messages: StoredMessage[]) => (messages.at(-1)?.order ?? 0) + 1;

const getConversation = async (context: ConversationContext) => {
  const [messages, tree, openFollowUp] = await Promise.all([
    anamnesisRepository.listMessages(context.preConsultationId),
    anamnesisRepository.loadTree(context.questionTreeId),
    anamnesisRepository.findOpenFollowUp(context.preConsultationId)
  ]);

  return toConversationDto({ context, messages, tree, openFollowUp });
};

const startFollowUp = async (
  context: ConversationContext,
  followUp: Omit<StoredFollowUp, 'id' | 'status' | 'question' | 'options'>,
  transaction: Transaction
) =>
  anamnesisChecker.checkInsertedOrThrow(
    await anamnesisRepository.insertFollowUp(
      {
        preConsultationId: context.preConsultationId,
        questionNodeId: followUp.questionNodeId,
        triggerMessageId: followUp.triggerMessageId,
        resumeNodeId: followUp.resumeNodeId
      },
      transaction
    )
  );

const recordTreeAnswer = async (
  context: ConversationContext,
  answer: TreeAnswer,
  state: ConversationState,
  transaction: Transaction
): Promise<RecordedAnswer> => {
  const { messages, tree, openFollowUp } = state;
  const currentNodeId = openFollowUp ? null : findCurrentQuestionNodeId(messages);
  const node = anamnesisChecker.checkCurrentNodeOrThrow(
    currentNodeId ? tree.get(currentNodeId) : undefined,
    answer
  );
  anamnesisChecker.checkAnswerFitsNodeOrThrow(node, answer);

  const resolved = describeAnswer(node, answer);
  const becameUrgent = resolved.isAlarm && !context.isUrgent;
  const followsUp = asksForFollowUp(answer);
  const [answerId] = await anamnesisRepository.appendMessages(
    context.preConsultationId,
    nextOrder(messages),
    planAnswerMessages({
      tree,
      node,
      resolved,
      clientMessageId: answer.clientMessageId,
      becomesUrgent: becameUrgent,
      followsUp
    }),
    transaction
  );

  if (!followsUp) {
    return { isFinished: endsTree(tree, resolved.nextNodeId), becameUrgent, followUpId: null };
  }

  const followUpId = await startFollowUp(
    context,
    {
      questionNodeId: node.id,
      triggerMessageId: anamnesisChecker.checkInsertedOrThrow(answerId),
      resumeNodeId: endsTree(tree, resolved.nextNodeId) ? null : resolved.nextNodeId
    },
    transaction
  );

  return { isFinished: false, becameUrgent, followUpId };
};

const recordFollowUpAnswer = async (
  context: ConversationContext,
  answer: FollowUpAnswer,
  state: ConversationState,
  transaction: Transaction
): Promise<RecordedAnswer> => {
  const { messages, tree, openFollowUp } = state;
  const followUp = anamnesisChecker.checkFollowUpAnswerOrThrow(openFollowUp, answer);
  const reply: NewMessage = {
    sender: AnamnesisMessageSender.Patient,
    kind: AnamnesisMessageKind.FollowUpAnswer,
    text: answer.text,
    questionNodeId: followUp.questionNodeId,
    clientMessageId: answer.clientMessageId
  };
  const askedForNode = await anamnesisRepository.countFollowUpsForNode(
    context.preConsultationId,
    followUp.questionNodeId,
    transaction
  );

  await anamnesisRepository.closeFollowUp(
    followUp.id,
    AiFollowUpStatus.Answered,
    null,
    transaction
  );

  if (askedForNode >= MAX_FOLLOW_UPS_PER_NODE) {
    await anamnesisRepository.appendMessages(
      context.preConsultationId,
      nextOrder(messages),
      [reply, planNextStep(tree, followUp.resumeNodeId)],
      transaction
    );

    return {
      isFinished: endsTree(tree, followUp.resumeNodeId),
      becameUrgent: false,
      followUpId: null
    };
  }

  const [replyId] = await anamnesisRepository.appendMessages(
    context.preConsultationId,
    nextOrder(messages),
    [reply],
    transaction
  );
  const followUpId = await startFollowUp(
    context,
    {
      questionNodeId: followUp.questionNodeId,
      triggerMessageId: anamnesisChecker.checkInsertedOrThrow(replyId),
      resumeNodeId: followUp.resumeNodeId
    },
    transaction
  );

  return { isFinished: false, becameUrgent: false, followUpId };
};

const recordAnswer = async (
  context: ConversationContext,
  request: AnamnesisAnswerRequest,
  transaction: Transaction
): Promise<RecordedAnswer> => {
  await anamnesisRepository.lockConversation(context.preConsultationId, transaction);
  const messages = await anamnesisRepository.listMessages(context.preConsultationId, transaction);

  if (messages.some((message) => message.clientMessageId === request.clientMessageId)) {
    return nothingRecorded(messages);
  }

  anamnesisChecker.checkConversationOpenOrThrow(context.isClosed);
  const [tree, openFollowUp] = await Promise.all([
    anamnesisRepository.loadTree(context.questionTreeId, transaction),
    anamnesisRepository.findOpenFollowUp(context.preConsultationId, transaction)
  ]);
  const state = { messages, tree, openFollowUp };

  return request.type === CurrentQuestionKind.AiFollowUp
    ? recordFollowUpAnswer(context, request, state, transaction)
    : recordTreeAnswer(context, request, state, transaction);
};

const buildFollowUpRequest = async (
  context: ConversationContext,
  followUpId: StoredFollowUp['id']
) => {
  const [messages, tree, stored] = await Promise.all([
    anamnesisRepository.listMessages(context.preConsultationId),
    anamnesisRepository.loadTree(context.questionTreeId),
    anamnesisRepository.findFollowUp(followUpId)
  ]);
  const { node, trigger } = anamnesisChecker.checkFollowUpSourcesOrThrow({
    followUp: stored,
    tree,
    messages
  });

  return {
    system: FOLLOW_UP_SYSTEM_PROMPT,
    messages: [
      { role: 'user' as const, content: buildFollowUpPrompt({ messages, node, trigger }) }
    ],
    output: followUpOutputSchema,
    maxTokens: FOLLOW_UP_MAX_TOKENS,
    effort: 'low' as const,
    attemptTimeoutMs: FOLLOW_UP_ATTEMPT_TIMEOUT_MS,
    transientRetries: FOLLOW_UP_TRANSIENT_RETRIES
  };
};

const completeFollowUp = async (
  context: ConversationContext,
  followUpId: StoredFollowUp['id'],
  output: FollowUpOutput,
  transaction: Transaction
): Promise<CompletedFollowUp> => {
  await anamnesisRepository.lockConversation(context.preConsultationId, transaction);
  const followUp = await anamnesisRepository.findFollowUp(followUpId, transaction);

  if (followUp?.status !== AiFollowUpStatus.Generating) return { becameUrgent: false };

  const messages = await anamnesisRepository.listMessages(context.preConsultationId, transaction);
  const becameUrgent = output.isPossibleAlarm && !context.isUrgent;
  const inserted = await anamnesisRepository.appendMessages(
    context.preConsultationId,
    nextOrder(messages),
    planFollowUpQuestionMessages(followUp, output, becameUrgent),
    transaction
  );

  if (output.isPossibleAlarm) {
    await anamnesisRepository.markAlarmSource(
      followUp.triggerMessageId,
      UrgencySource.Ai,
      transaction
    );
  }

  await anamnesisRepository.markFollowUpAsked(
    followUpId,
    output,
    anamnesisChecker.checkInsertedOrThrow(inserted.at(-1)),
    transaction
  );

  return { becameUrgent };
};

const claimFollowUpRetry = async (
  context: ConversationContext,
  actionRequestId: string
): Promise<ClaimedRetry> => {
  if (await anamnesisRepository.isActionHandled(context.preConsultationId, actionRequestId)) {
    return { followUpId: null };
  }

  anamnesisChecker.checkConversationOpenOrThrow(context.isClosed);
  const staleBefore = new Date(now().getTime() - FOLLOW_UP_STALE_AFTER_MS);
  const claimed = await anamnesisRepository.claimFollowUpForRetry(
    context.preConsultationId,
    actionRequestId,
    staleBefore
  );

  return { followUpId: anamnesisChecker.checkRetryClaimedOrThrow(claimed) };
};

const skipFollowUp = async (
  context: ConversationContext,
  actionRequestId: string,
  transaction: Transaction
): Promise<RecordedAnswer> => {
  await anamnesisRepository.lockConversation(context.preConsultationId, transaction);
  const messages = await anamnesisRepository.listMessages(context.preConsultationId, transaction);

  if (
    await anamnesisRepository.isActionHandled(
      context.preConsultationId,
      actionRequestId,
      transaction
    )
  ) {
    return nothingRecorded(messages);
  }

  anamnesisChecker.checkConversationOpenOrThrow(context.isClosed);
  const [tree, openFollowUp] = await Promise.all([
    anamnesisRepository.loadTree(context.questionTreeId, transaction),
    anamnesisRepository.findOpenFollowUp(context.preConsultationId, transaction)
  ]);
  const followUp = anamnesisChecker.checkFailedFollowUpOrThrow(openFollowUp);

  await anamnesisRepository.closeFollowUp(
    followUp.id,
    AiFollowUpStatus.Skipped,
    actionRequestId,
    transaction
  );
  await anamnesisRepository.appendMessages(
    context.preConsultationId,
    nextOrder(messages),
    [planNextStep(tree, followUp.resumeNodeId)],
    transaction
  );

  return {
    isFinished: endsTree(tree, followUp.resumeNodeId),
    becameUrgent: false,
    followUpId: null
  };
};

const getSummaryInput = async (preConsultationId: PreConsultation['id']) => {
  const messages = await anamnesisRepository.listMessages(preConsultationId);

  return {
    transcript: describeTranscript(messages),
    alarmSymptoms: toAlarmSymptoms(messages)
  };
};

const findInitialAnswers = async (preConsultationIds: PreConsultation['id'][]) => {
  const answers = await anamnesisRepository.listInitialAnswers(preConsultationIds);

  return new Map(answers.map(({ preConsultationId, text }) => [preConsultationId, text]));
};

const listTranscript = (preConsultationId: PreConsultation['id']) =>
  anamnesisRepository.listMessages(preConsultationId);

export const anamnesisService = {
  findInitialAnswers,
  listTranscript,
  getSummaryInput,
  askInitialQuestion: anamnesisRepository.askInitialQuestion,
  getConversation,
  recordAnswer,
  buildFollowUpRequest,
  completeFollowUp,
  failFollowUp: anamnesisRepository.failFollowUp,
  claimFollowUpRetry,
  skipFollowUp
};
