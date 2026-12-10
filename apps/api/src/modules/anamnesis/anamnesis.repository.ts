import { and, asc, count, desc, eq, inArray, lt, or, sql } from 'drizzle-orm';
import {
  AiFollowUpStatus,
  AnamnesisMessageKind,
  AnamnesisMessageSender,
  type PreConsultation,
  type QuestionTree,
  type UrgencySource
} from '@clinai/domain';
import { type Database, db, type Transaction } from '@backend/infra/db.ts';
import {
  aiFollowUps,
  anamnesisMessages,
  preConsultations,
  questionNodeOptions,
  questionNodes
} from '@backend/schema/index.ts';
import { FIRST_MESSAGE_ORDER } from './constants.ts';
import type {
  FollowUpOutput,
  NewFollowUp,
  NewMessage,
  QuestionTreeGraph,
  StoredFollowUp,
  StoredMessage,
  TreeNode
} from './types.ts';

type Executor = Database | Transaction;

const askInitialQuestion = async (
  preConsultationId: PreConsultation['id'],
  questionTreeId: QuestionTree['id'],
  transaction: Transaction
) => {
  const [initialNode] = await transaction
    .select({ id: questionNodes.id, text: questionNodes.text })
    .from(questionNodes)
    .where(and(eq(questionNodes.treeId, questionTreeId), eq(questionNodes.isInitial, true)));

  if (!initialNode) return false;

  await transaction
    .insert(anamnesisMessages)
    .values({
      preConsultationId,
      order: FIRST_MESSAGE_ORDER,
      sender: AnamnesisMessageSender.Tree,
      kind: AnamnesisMessageKind.Question,
      questionNodeId: initialNode.id,
      text: initialNode.text
    })
    .onConflictDoNothing();

  return true;
};

const lockConversation = async (
  preConsultationId: PreConsultation['id'],
  transaction: Transaction
) => {
  await transaction
    .select({ id: preConsultations.id })
    .from(preConsultations)
    .where(eq(preConsultations.id, preConsultationId))
    .for('update');
};

const listMessages = (
  preConsultationId: PreConsultation['id'],
  executor: Executor = db
): Promise<StoredMessage[]> =>
  executor
    .select({
      id: anamnesisMessages.id,
      order: anamnesisMessages.order,
      sender: anamnesisMessages.sender,
      kind: anamnesisMessages.kind,
      text: anamnesisMessages.text,
      alarmSource: anamnesisMessages.alarmSource,
      questionNodeId: anamnesisMessages.questionNodeId,
      clientMessageId: anamnesisMessages.clientMessageId,
      createdAt: anamnesisMessages.createdAt
    })
    .from(anamnesisMessages)
    .where(eq(anamnesisMessages.preConsultationId, preConsultationId))
    .orderBy(asc(anamnesisMessages.order));

const loadTree = async (
  questionTreeId: QuestionTree['id'],
  executor: Executor = db
): Promise<QuestionTreeGraph> => {
  const nodes = await executor
    .select({
      id: questionNodes.id,
      text: questionNodes.text,
      type: questionNodes.type,
      isInitial: questionNodes.isInitial,
      nextNodeId: questionNodes.nextNodeId
    })
    .from(questionNodes)
    .where(eq(questionNodes.treeId, questionTreeId));

  const options = await executor
    .select({
      id: questionNodeOptions.id,
      nodeId: questionNodeOptions.nodeId,
      position: questionNodeOptions.position,
      text: questionNodeOptions.text,
      nextNodeId: questionNodeOptions.nextNodeId,
      isAlarmSymptom: questionNodeOptions.isAlarmSymptom,
      isExclusive: questionNodeOptions.isExclusive,
      isOther: questionNodeOptions.isOther
    })
    .from(questionNodeOptions)
    .where(
      inArray(
        questionNodeOptions.nodeId,
        nodes.map((node) => node.id)
      )
    )
    .orderBy(asc(questionNodeOptions.position));

  return new Map(
    nodes.map((node) => [
      node.id,
      {
        ...node,
        options: options
          .filter((option) => option.nodeId === node.id)
          .map(({ nodeId: _nodeId, ...option }) => option)
      }
    ])
  );
};

const appendMessages = async (
  preConsultationId: PreConsultation['id'],
  firstOrder: number,
  messages: NewMessage[],
  transaction: Transaction
): Promise<StoredMessage['id'][]> => {
  const inserted = await transaction
    .insert(anamnesisMessages)
    .values(
      messages.map((message, index) => ({
        ...message,
        preConsultationId,
        order: firstOrder + index
      }))
    )
    .returning({ id: anamnesisMessages.id, order: anamnesisMessages.order });

  return inserted.toSorted((first, second) => first.order - second.order).map(({ id }) => id);
};

const followUpColumns = {
  id: aiFollowUps.id,
  questionNodeId: aiFollowUps.questionNodeId,
  triggerMessageId: aiFollowUps.triggerMessageId,
  resumeNodeId: aiFollowUps.resumeNodeId,
  status: aiFollowUps.status,
  question: aiFollowUps.question,
  options: aiFollowUps.options
};

const OPEN_FOLLOW_UP_STATUSES = [
  AiFollowUpStatus.Generating,
  AiFollowUpStatus.Failed,
  AiFollowUpStatus.Asked
];

const findOpenFollowUp = async (
  preConsultationId: PreConsultation['id'],
  executor: Executor = db
): Promise<StoredFollowUp | null> => {
  const [row] = await executor
    .select(followUpColumns)
    .from(aiFollowUps)
    .where(
      and(
        eq(aiFollowUps.preConsultationId, preConsultationId),
        inArray(aiFollowUps.status, OPEN_FOLLOW_UP_STATUSES)
      )
    )
    .orderBy(desc(aiFollowUps.createdAt))
    .limit(1);

  return row ?? null;
};

const findFollowUp = async (
  followUpId: StoredFollowUp['id'],
  executor: Executor = db
): Promise<StoredFollowUp | null> => {
  const [row] = await executor
    .select(followUpColumns)
    .from(aiFollowUps)
    .where(eq(aiFollowUps.id, followUpId));

  return row ?? null;
};

const isActionHandled = async (
  preConsultationId: PreConsultation['id'],
  actionRequestId: string,
  executor: Executor = db
) => {
  const [row] = await executor
    .select({ id: aiFollowUps.id })
    .from(aiFollowUps)
    .where(
      and(
        eq(aiFollowUps.preConsultationId, preConsultationId),
        eq(aiFollowUps.actionRequestId, actionRequestId)
      )
    );

  return row !== undefined;
};

const countFollowUpsForNode = async (
  preConsultationId: PreConsultation['id'],
  questionNodeId: TreeNode['id'],
  transaction: Transaction
) => {
  const [row] = await transaction
    .select({ total: count() })
    .from(aiFollowUps)
    .where(
      and(
        eq(aiFollowUps.preConsultationId, preConsultationId),
        eq(aiFollowUps.questionNodeId, questionNodeId)
      )
    );

  return row?.total ?? 0;
};

const insertFollowUp = async (followUp: NewFollowUp, transaction: Transaction) => {
  const [row] = await transaction
    .insert(aiFollowUps)
    .values(followUp)
    .returning({ id: aiFollowUps.id });

  return row?.id ?? null;
};

const claimFollowUpForRetry = async (
  preConsultationId: PreConsultation['id'],
  actionRequestId: string,
  staleBefore: Date
) => {
  const [row] = await db
    .update(aiFollowUps)
    .set({ status: AiFollowUpStatus.Generating, actionRequestId, updatedAt: sql`now()` })
    .where(
      and(
        eq(aiFollowUps.preConsultationId, preConsultationId),
        or(
          eq(aiFollowUps.status, AiFollowUpStatus.Failed),
          and(
            eq(aiFollowUps.status, AiFollowUpStatus.Generating),
            lt(aiFollowUps.updatedAt, staleBefore)
          )
        )
      )
    )
    .returning({ id: aiFollowUps.id });

  return row?.id ?? null;
};

const failFollowUp = async (followUpId: StoredFollowUp['id']) => {
  await db
    .update(aiFollowUps)
    .set({ status: AiFollowUpStatus.Failed, updatedAt: sql`now()` })
    .where(
      and(eq(aiFollowUps.id, followUpId), eq(aiFollowUps.status, AiFollowUpStatus.Generating))
    );
};

const markFollowUpAsked = async (
  followUpId: StoredFollowUp['id'],
  output: FollowUpOutput,
  questionMessageId: StoredMessage['id'],
  transaction: Transaction
) => {
  await transaction
    .update(aiFollowUps)
    .set({
      status: AiFollowUpStatus.Asked,
      question: output.question,
      options: output.options,
      isPossibleAlarm: output.isPossibleAlarm,
      questionMessageId,
      updatedAt: sql`now()`
    })
    .where(eq(aiFollowUps.id, followUpId));
};

const markAlarmSource = async (
  messageId: StoredMessage['id'],
  source: UrgencySource,
  transaction: Transaction
) => {
  await transaction
    .update(anamnesisMessages)
    .set({ alarmSource: source })
    .where(eq(anamnesisMessages.id, messageId));
};

const closeFollowUp = async (
  followUpId: StoredFollowUp['id'],
  status: AiFollowUpStatus.Answered | AiFollowUpStatus.Skipped,
  actionRequestId: string | null,
  transaction: Transaction
) => {
  await transaction
    .update(aiFollowUps)
    .set({ status, ...(actionRequestId ? { actionRequestId } : {}), updatedAt: sql`now()` })
    .where(eq(aiFollowUps.id, followUpId));
};

const listInitialAnswers = (preConsultationIds: PreConsultation['id'][]) =>
  db
    .select({
      preConsultationId: anamnesisMessages.preConsultationId,
      text: anamnesisMessages.text
    })
    .from(anamnesisMessages)
    .innerJoin(questionNodes, eq(questionNodes.id, anamnesisMessages.questionNodeId))
    .where(
      and(
        inArray(anamnesisMessages.preConsultationId, preConsultationIds),
        eq(questionNodes.isInitial, true),
        eq(anamnesisMessages.sender, AnamnesisMessageSender.Patient),
        eq(anamnesisMessages.kind, AnamnesisMessageKind.Answer)
      )
    );

export const anamnesisRepository = {
  listInitialAnswers,
  markAlarmSource,
  askInitialQuestion,
  lockConversation,
  listMessages,
  loadTree,
  appendMessages,
  findOpenFollowUp,
  findFollowUp,
  isActionHandled,
  countFollowUpsForNode,
  insertFollowUp,
  claimFollowUpForRetry,
  failFollowUp,
  markFollowUpAsked,
  closeFollowUp
};
