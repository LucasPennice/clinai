import {
  type AttachedStudy,
  ConcordanceRating,
  type Doctor,
  type PreConsultation,
  StudyType
} from '@clinai/domain';
import { and, asc, count, eq, gte, isNull, sql } from 'drizzle-orm';
import { db, type Transaction } from '@backend/infra/db.ts';
import {
  aiImageInterpretations,
  attachedStudies,
  concordanceEvaluations,
  diagnoses,
  doctorAiComparisons
} from '@backend/schema/index.ts';
import type {
  EvaluableInterpretation,
  NewConcordanceEvaluation,
  RecentEvaluationCounts,
  StoredStudyAnalysis
} from './types.ts';

const listStudyAnalyses = (
  preConsultationId: PreConsultation['id']
): Promise<StoredStudyAnalysis[]> =>
  db
    .select({
      attachedStudyId: attachedStudies.id,
      type: attachedStudies.type,
      studyDate: attachedStudies.studyDate,
      interpretationStatus: aiImageInterpretations.status,
      model: aiImageInterpretations.model,
      modelVersion: aiImageInterpretations.modelVersion,
      interpretation: aiImageInterpretations.interpretation,
      comparisonStatus: doctorAiComparisons.status,
      comparisonContent: doctorAiComparisons.content,
      rating: concordanceEvaluations.rating,
      comment: concordanceEvaluations.comment,
      evaluatedAt: concordanceEvaluations.createdAt
    })
    .from(attachedStudies)
    .innerJoin(
      aiImageInterpretations,
      eq(aiImageInterpretations.attachedStudyId, attachedStudies.id)
    )
    .leftJoin(
      doctorAiComparisons,
      eq(doctorAiComparisons.aiImageInterpretationId, aiImageInterpretations.id)
    )
    .leftJoin(
      concordanceEvaluations,
      eq(concordanceEvaluations.aiImageInterpretationId, aiImageInterpretations.id)
    )
    .where(
      and(
        eq(attachedStudies.preConsultationId, preConsultationId),
        eq(attachedStudies.type, StudyType.ChestXray),
        isNull(attachedStudies.deletedAt)
      )
    )
    .orderBy(asc(attachedStudies.createdAt), asc(attachedStudies.id));

const lockInterpretation = async (
  attachedStudyId: AttachedStudy['id'],
  transaction: Transaction
): Promise<EvaluableInterpretation | null> => {
  const [row] = await transaction
    .select({
      id: aiImageInterpretations.id,
      studyType: attachedStudies.type,
      status: aiImageInterpretations.status
    })
    .from(aiImageInterpretations)
    .innerJoin(attachedStudies, eq(attachedStudies.id, aiImageInterpretations.attachedStudyId))
    .where(eq(aiImageInterpretations.attachedStudyId, attachedStudyId))
    .for('update', { of: aiImageInterpretations });

  return row ?? null;
};

const insertEvaluation = async (evaluation: NewConcordanceEvaluation, transaction: Transaction) => {
  const [row] = await transaction
    .insert(concordanceEvaluations)
    .values(evaluation)
    .onConflictDoNothing({ target: concordanceEvaluations.aiImageInterpretationId })
    .returning({
      rating: concordanceEvaluations.rating,
      comment: concordanceEvaluations.comment,
      createdAt: concordanceEvaluations.createdAt
    });

  return row ?? null;
};

const countRecentChestXrayEvaluations = async (
  doctorId: Doctor['id'],
  since: Date
): Promise<RecentEvaluationCounts> => {
  const [row] = await db
    .select({
      total: count(),
      doesNotMatch:
        sql<number>`count(*) filter (where ${concordanceEvaluations.rating} = ${ConcordanceRating.DoesNotMatch})`.mapWith(
          Number
        )
    })
    .from(concordanceEvaluations)
    .innerJoin(diagnoses, eq(diagnoses.id, concordanceEvaluations.diagnosisId))
    .innerJoin(
      aiImageInterpretations,
      eq(aiImageInterpretations.id, concordanceEvaluations.aiImageInterpretationId)
    )
    .innerJoin(attachedStudies, eq(attachedStudies.id, aiImageInterpretations.attachedStudyId))
    .where(
      and(
        eq(diagnoses.doctorId, doctorId),
        eq(attachedStudies.type, StudyType.ChestXray),
        gte(concordanceEvaluations.createdAt, since)
      )
    );

  return { total: row?.total ?? 0, doesNotMatch: row?.doesNotMatch ?? 0 };
};

export const concordanceRepository = {
  listStudyAnalyses,
  lockInterpretation,
  insertEvaluation,
  countRecentChestXrayEvaluations
};
