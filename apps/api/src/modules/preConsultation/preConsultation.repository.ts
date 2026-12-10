import { and, desc, eq, sql } from 'drizzle-orm';
import { type Appointment, QuestionTreeStatus, type Specialty } from '@clinai/domain';
import type { Transaction } from '@backend/infra/db.ts';
import { preConsultations, questionTrees } from '@backend/schema/index.ts';

const createIfMissing = async (
  appointmentId: Appointment['id'],
  specialtyId: Specialty['id'],
  transaction: Transaction
) => {
  const publishedTree = transaction
    .select({ id: questionTrees.id })
    .from(questionTrees)
    .where(
      and(
        eq(questionTrees.specialtyId, specialtyId),
        eq(questionTrees.status, QuestionTreeStatus.Published)
      )
    )
    .orderBy(desc(questionTrees.version))
    .limit(1);

  await transaction
    .insert(preConsultations)
    .values({ appointmentId, questionTreeId: sql`(${publishedTree})` })
    .onConflictDoNothing({ target: preConsultations.appointmentId });
};

export const preConsultationRepository = { createIfMissing };
