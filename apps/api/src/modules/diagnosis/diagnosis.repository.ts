import {
  DiagnosisStatus,
  type Appointment,
  type Diagnosis,
  type StudyFindingDto
} from '@clinai/domain';
import { asc, eq } from 'drizzle-orm';
import { db, type Transaction } from '@backend/infra/db.ts';
import { diagnoses, studyFindings } from '@backend/schema/index.ts';
import type { DiagnosisDraft, StoredDiagnosis } from './types.ts';

const diagnosisColumns = {
  id: diagnoses.id,
  icd10Code: diagnoses.icd10Code,
  note: diagnoses.note,
  status: diagnoses.status,
  sealedAt: diagnoses.sealedAt
};

const listFindings = (diagnosisId: Diagnosis['id'], executor: Transaction | typeof db) =>
  executor
    .select({ attachedStudyId: studyFindings.attachedStudyId, text: studyFindings.text })
    .from(studyFindings)
    .where(eq(studyFindings.diagnosisId, diagnosisId))
    .orderBy(asc(studyFindings.attachedStudyId));

const findByAppointment = async (
  appointmentId: Appointment['id']
): Promise<StoredDiagnosis | null> => {
  const [row] = await db
    .select(diagnosisColumns)
    .from(diagnoses)
    .where(eq(diagnoses.appointmentId, appointmentId));

  return row ? { ...row, findings: await listFindings(row.id, db) } : null;
};

const lockByAppointment = async (appointmentId: Appointment['id'], transaction: Transaction) => {
  const [row] = await transaction
    .select({ id: diagnoses.id, status: diagnoses.status })
    .from(diagnoses)
    .where(eq(diagnoses.appointmentId, appointmentId))
    .for('update');

  return row ?? null;
};

const upsertDraft = async (draft: DiagnosisDraft, at: Date, transaction: Transaction) => {
  const [row] = await transaction
    .insert(diagnoses)
    .values({
      appointmentId: draft.appointmentId,
      doctorId: draft.doctorId,
      icd10Code: draft.icd10Code,
      note: draft.note,
      status: DiagnosisStatus.Draft,
      updatedAt: at
    })
    .onConflictDoUpdate({
      target: diagnoses.appointmentId,
      set: { icd10Code: draft.icd10Code, note: draft.note, updatedAt: at }
    })
    .returning({ id: diagnoses.id });

  return row?.id ?? null;
};

const replaceFindings = async (
  diagnosisId: Diagnosis['id'],
  findings: StudyFindingDto[],
  transaction: Transaction
) => {
  await transaction.delete(studyFindings).where(eq(studyFindings.diagnosisId, diagnosisId));

  if (findings.length > 0) {
    await transaction
      .insert(studyFindings)
      .values(findings.map((finding) => ({ ...finding, diagnosisId })));
  }
};

const seal = (diagnosisId: Diagnosis['id'], at: Date, transaction: Transaction) =>
  transaction
    .update(diagnoses)
    .set({ status: DiagnosisStatus.Sealed, sealedAt: at, updatedAt: at })
    .where(eq(diagnoses.id, diagnosisId));

export const diagnosisRepository = {
  findByAppointment,
  lockByAppointment,
  upsertDraft,
  replaceFindings,
  seal
};
