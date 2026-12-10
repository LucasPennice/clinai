import {
  AiImageInterpretationStatus,
  type AttachedStudy,
  type Diagnosis,
  DiagnosisStatus,
  type DoctorAiComparison,
  DoctorAiComparisonStatus,
  StudyType
} from '@clinai/domain';
import { and, eq, isNull } from 'drizzle-orm';
import { db, type Transaction } from '@backend/infra/db.ts';
import {
  aiImageInterpretations,
  appointments,
  attachedStudies,
  diagnoses,
  doctorAiComparisons,
  preConsultations,
  studyFindings
} from '@backend/schema/index.ts';
import type { ComparisonInput, ComparisonOutput } from './types.ts';

const comparableInterpretation = and(
  eq(attachedStudies.type, StudyType.ChestXray),
  isNull(attachedStudies.deletedAt),
  eq(aiImageInterpretations.status, AiImageInterpretationStatus.Completed)
);

const insertGenerating = async (
  rows: { diagnosisId: Diagnosis['id']; aiImageInterpretationId: string }[],
  transaction: Transaction
) => {
  if (rows.length === 0) return [];

  const inserted = await transaction
    .insert(doctorAiComparisons)
    .values(rows)
    .onConflictDoNothing({ target: doctorAiComparisons.aiImageInterpretationId })
    .returning({ id: doctorAiComparisons.id });

  return inserted.map((row) => row.id);
};

const createForSealedDiagnosis = async (diagnosisId: Diagnosis['id'], transaction: Transaction) => {
  const interpretations = await transaction
    .select({ aiImageInterpretationId: aiImageInterpretations.id })
    .from(diagnoses)
    .innerJoin(preConsultations, eq(preConsultations.appointmentId, diagnoses.appointmentId))
    .innerJoin(attachedStudies, eq(attachedStudies.preConsultationId, preConsultations.id))
    .innerJoin(
      aiImageInterpretations,
      eq(aiImageInterpretations.attachedStudyId, attachedStudies.id)
    )
    .where(and(eq(diagnoses.id, diagnosisId), comparableInterpretation))
    .for('update', { of: attachedStudies });

  return insertGenerating(
    interpretations.map(({ aiImageInterpretationId }) => ({
      diagnosisId,
      aiImageInterpretationId
    })),
    transaction
  );
};

const createForInterpretation = async (
  attachedStudyId: AttachedStudy['id'],
  transaction: Transaction
) => {
  const sealed = await transaction
    .select({
      diagnosisId: diagnoses.id,
      aiImageInterpretationId: aiImageInterpretations.id
    })
    .from(attachedStudies)
    .innerJoin(
      aiImageInterpretations,
      eq(aiImageInterpretations.attachedStudyId, attachedStudies.id)
    )
    .innerJoin(preConsultations, eq(preConsultations.id, attachedStudies.preConsultationId))
    .innerJoin(diagnoses, eq(diagnoses.appointmentId, preConsultations.appointmentId))
    .where(
      and(
        eq(attachedStudies.id, attachedStudyId),
        eq(diagnoses.status, DiagnosisStatus.Sealed),
        comparableInterpretation
      )
    );

  return insertGenerating(sealed, transaction);
};

const findGenerationInput = async (
  comparisonId: DoctorAiComparison['id']
): Promise<ComparisonInput | null> => {
  const [row] = await db
    .select({
      comparisonId: doctorAiComparisons.id,
      appointmentId: appointments.id,
      patientId: appointments.patientId,
      preConsultationId: preConsultations.id,
      icd10Code: diagnoses.icd10Code,
      note: diagnoses.note,
      finding: studyFindings.text,
      studyType: attachedStudies.type,
      interpretation: aiImageInterpretations.interpretation
    })
    .from(doctorAiComparisons)
    .innerJoin(diagnoses, eq(diagnoses.id, doctorAiComparisons.diagnosisId))
    .innerJoin(
      aiImageInterpretations,
      eq(aiImageInterpretations.id, doctorAiComparisons.aiImageInterpretationId)
    )
    .innerJoin(attachedStudies, eq(attachedStudies.id, aiImageInterpretations.attachedStudyId))
    .innerJoin(preConsultations, eq(preConsultations.id, attachedStudies.preConsultationId))
    .innerJoin(appointments, eq(appointments.id, preConsultations.appointmentId))
    .leftJoin(
      studyFindings,
      and(
        eq(studyFindings.diagnosisId, diagnoses.id),
        eq(studyFindings.attachedStudyId, attachedStudies.id)
      )
    )
    .where(
      and(
        eq(doctorAiComparisons.id, comparisonId),
        eq(doctorAiComparisons.status, DoctorAiComparisonStatus.Generating)
      )
    );

  if (!row?.interpretation) return null;

  return { ...row, interpretation: row.interpretation };
};

const finish = async (
  comparisonId: DoctorAiComparison['id'],
  result: { status: DoctorAiComparisonStatus; content: ComparisonOutput | null },
  at: Date
) => {
  const updated = await db
    .update(doctorAiComparisons)
    .set({ ...result, updatedAt: at })
    .where(
      and(
        eq(doctorAiComparisons.id, comparisonId),
        eq(doctorAiComparisons.status, DoctorAiComparisonStatus.Generating)
      )
    )
    .returning({ id: doctorAiComparisons.id });

  return updated.length > 0;
};

export const doctorAiComparisonRepository = {
  createForSealedDiagnosis,
  createForInterpretation,
  findGenerationInput,
  finish
};
