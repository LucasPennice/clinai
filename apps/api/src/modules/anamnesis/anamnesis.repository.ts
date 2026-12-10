import { and, eq } from 'drizzle-orm';
import { AnamnesisMessageSender, type PreConsultation, type QuestionTree } from '@clinai/domain';
import type { Transaction } from '@backend/infra/db.ts';
import { anamnesisMessages, questionNodes } from '@backend/schema/index.ts';

const FIRST_MESSAGE_ORDER = 1;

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
      questionNodeId: initialNode.id,
      text: initialNode.text
    })
    .onConflictDoNothing();

  return true;
};

export const anamnesisRepository = { askInitialQuestion };
