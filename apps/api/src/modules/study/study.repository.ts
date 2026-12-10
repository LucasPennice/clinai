import { and, asc, count, eq, isNull } from 'drizzle-orm';
import type { AttachedStudy, AttachedStudyForPatientDto, PreConsultation } from '@clinai/domain';
import { db, type Transaction } from '@backend/infra/db.ts';
import { aiImageInterpretations, attachedStudies, preConsultations } from '@backend/schema/index.ts';
import type { NewAttachedStudy, StoredStudy } from './types.ts';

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

const listForPatient = (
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
  transaction
    .update(attachedStudies)
    .set({ deletedAt: at })
    .where(eq(attachedStudies.id, studyId));

export const studyRepository = {
  listForPatient,
  lockPreConsultation,
  lockStudy,
  findForPatient,
  countActive,
  insert,
  markDeleted
};
