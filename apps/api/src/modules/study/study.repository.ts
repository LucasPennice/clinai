import { and, asc, count, eq, inArray, isNull } from 'drizzle-orm';
import {
  AiImageInterpretationStatus,
  type AttachedStudy,
  type AttachedStudyForPatientDto,
  type PreConsultation
} from '@clinai/domain';
import { db, type Transaction } from '@backend/infra/db.ts';
import {
  aiImageInterpretations,
  appointments,
  attachedStudies,
  preConsultations
} from '@backend/schema/index.ts';
import type {
  AnalysisResult,
  NewAttachedStudy,
  StoredStudy,
  StudyContentTarget,
  StudyForAnalysis
} from './types.ts';

const patientColumns = {
  id: attachedStudies.id,
  type: attachedStudies.type,
  studyDate: attachedStudies.studyDate,
  mimeType: attachedStudies.mimeType,
  sizeBytes: attachedStudies.sizeBytes
};

const storedColumns = {
  id: attachedStudies.id,
  preConsultationId: attachedStudies.preConsultationId,
  storageKey: attachedStudies.storageKey,
  deletedAt: attachedStudies.deletedAt
};

const listActive = (
  preConsultationId: PreConsultation['id']
): Promise<AttachedStudyForPatientDto[]> =>
  db
    .select(patientColumns)
    .from(attachedStudies)
    .where(
      and(
        eq(attachedStudies.preConsultationId, preConsultationId),
        isNull(attachedStudies.deletedAt)
      )
    )
    .orderBy(asc(attachedStudies.createdAt));

const findContentTarget = async (
  studyId: AttachedStudy['id']
): Promise<StudyContentTarget | null> => {
  const [row] = await db
    .select({
      ...storedColumns,
      mimeType: attachedStudies.mimeType,
      sizeBytes: attachedStudies.sizeBytes,
      doctorId: appointments.doctorId,
      patientId: appointments.patientId
    })
    .from(attachedStudies)
    .innerJoin(preConsultations, eq(preConsultations.id, attachedStudies.preConsultationId))
    .innerJoin(appointments, eq(appointments.id, preConsultations.appointmentId))
    .where(eq(attachedStudies.id, studyId));

  return row ?? null;
};

const lockPreConsultation = (preConsultationId: PreConsultation['id'], transaction: Transaction) =>
  transaction
    .select({ id: preConsultations.id })
    .from(preConsultations)
    .where(eq(preConsultations.id, preConsultationId))
    .for('update');

const lockStudy = async (
  studyId: AttachedStudy['id'],
  transaction: Transaction
): Promise<StoredStudy | null> => {
  const [row] = await transaction
    .select(storedColumns)
    .from(attachedStudies)
    .where(eq(attachedStudies.id, studyId))
    .for('update');

  return row ?? null;
};

const findForPatient = async (
  studyId: AttachedStudy['id'],
  transaction: Transaction
): Promise<AttachedStudyForPatientDto | null> => {
  const [row] = await transaction
    .select(patientColumns)
    .from(attachedStudies)
    .where(eq(attachedStudies.id, studyId));

  return row ?? null;
};

const countActive = async (preConsultationId: PreConsultation['id'], transaction: Transaction) => {
  const [row] = await transaction
    .select({ total: count() })
    .from(attachedStudies)
    .where(
      and(
        eq(attachedStudies.preConsultationId, preConsultationId),
        isNull(attachedStudies.deletedAt)
      )
    );

  return row?.total ?? 0;
};

const insert = async (
  { interpretationStatus, ...study }: NewAttachedStudy,
  transaction: Transaction
): Promise<AttachedStudyForPatientDto> => {
  await transaction.insert(attachedStudies).values(study);
  await transaction
    .insert(aiImageInterpretations)
    .values({ attachedStudyId: study.id, status: interpretationStatus });

  return {
    id: study.id,
    type: study.type,
    studyDate: study.studyDate,
    mimeType: study.mimeType,
    sizeBytes: study.sizeBytes
  };
};

const markDeleted = (studyId: AttachedStudy['id'], at: Date, transaction: Transaction) =>
  transaction.update(attachedStudies).set({ deletedAt: at }).where(eq(attachedStudies.id, studyId));

const findPendingAnalysis = async (
  studyId: AttachedStudy['id']
): Promise<StudyForAnalysis | null> => {
  const [row] = await db
    .select({
      id: attachedStudies.id,
      type: attachedStudies.type,
      mimeType: attachedStudies.mimeType,
      storageKey: attachedStudies.storageKey
    })
    .from(attachedStudies)
    .innerJoin(
      aiImageInterpretations,
      eq(aiImageInterpretations.attachedStudyId, attachedStudies.id)
    )
    .where(
      and(
        eq(attachedStudies.id, studyId),
        isNull(attachedStudies.deletedAt),
        eq(aiImageInterpretations.status, AiImageInterpretationStatus.Pending)
      )
    );

  return row ?? null;
};

const savePendingAnalysis = async (
  studyId: AttachedStudy['id'],
  result: AnalysisResult,
  transaction: Transaction
) => {
  const updated = await transaction
    .update(aiImageInterpretations)
    .set(result)
    .where(
      and(
        eq(aiImageInterpretations.attachedStudyId, studyId),
        eq(aiImageInterpretations.status, AiImageInterpretationStatus.Pending)
      )
    )
    .returning({ id: aiImageInterpretations.id });

  return updated.length > 0;
};

const listActiveTypes = (preConsultationIds: PreConsultation['id'][]) =>
  db
    .select({ preConsultationId: attachedStudies.preConsultationId, type: attachedStudies.type })
    .from(attachedStudies)
    .where(
      and(
        inArray(attachedStudies.preConsultationId, preConsultationIds),
        isNull(attachedStudies.deletedAt)
      )
    )
    .orderBy(asc(attachedStudies.createdAt));

export const studyRepository = {
  findContentTarget,
  listActiveTypes,
  listActive,
  lockPreConsultation,
  lockStudy,
  findForPatient,
  countActive,
  insert,
  markDeleted,
  findPendingAnalysis,
  savePendingAnalysis
};
