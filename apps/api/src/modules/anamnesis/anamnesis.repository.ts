import { and, asc, eq, inArray } from 'drizzle-orm';
import {
  AnamnesisMessageKind,
  AnamnesisMessageSender,
  type PreConsultation,
  type QuestionTree
} from '@clinai/domain';
import { type Database, db, type Transaction } from '@backend/infra/db.ts';
import {
  anamnesisMessages,
  preConsultations,
  questionNodeOptions,
  questionNodes
} from '@backend/schema/index.ts';
import { FIRST_MESSAGE_ORDER } from './constants.ts';
import type { NewMessage, QuestionTreeGraph, StoredMessage } from './types.ts';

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
) => {
  await transaction.insert(anamnesisMessages).values(
    messages.map((message, index) => ({
      ...message,
      preConsultationId,
      order: firstOrder + index
    }))
  );
};

export const anamnesisRepository = {
  askInitialQuestion,
  lockConversation,
  listMessages,
  loadTree,
  appendMessages
};
