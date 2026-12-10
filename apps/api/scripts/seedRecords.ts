import { AiImageInterpretationStatus, StudyFormat, StudyType, UserRole } from '@clinai/domain';
import type { Transaction } from '@backend/infra/db.ts';
import { objectKeyFor } from '@backend/infra/r2.ts';
import { aiImageInterpretations, attachedStudies, patients, users } from '@backend/schema/index.ts';
import type { MedicalTreeNodeKey } from './seedTree.ts';
import {
  COMPLETED_INTERPRETATION,
  patientIdentity,
  SEED_CHEST_XRAY_PNG,
  type SeedPatient
} from './seedData.ts';

export const HOUR_MS = 60 * 60 * 1000;

export const DAY_MS = 24 * HOUR_MS;

export interface SeedUpload {
  key: string;
  content: Buffer;
}

export interface SeedContext {
  transaction: Transaction;
  uploads: SeedUpload[];
  passwordHash: string;
  now: Date;
  specialtyId: string;
  treeId: string;
  nodeIds: Record<MedicalTreeNodeKey, string>;
  doctorIds: Record<string, string>;
}

export const insertUser = async (
  context: Pick<SeedContext, 'transaction' | 'passwordHash'>,
  user: { role: UserRole; firstName: string; lastName: string; email: string }
) => {
  const [row] = await context.transaction
    .insert(users)
    .values({ ...user, emailIndex: user.email, passwordHash: context.passwordHash })
    .returning({ id: users.id });

  return row!.id;
};

export const insertSeedStudy = async (
  context: SeedContext,
  preConsultationId: string,
  status: AiImageInterpretationStatus,
  at: Date = context.now
) => {
  const storageKey = objectKeyFor(`studies/${preConsultationId}/seed-chest-xray.png`);
  const [study] = await context.transaction
    .insert(attachedStudies)
    .values({
      preConsultationId,
      type: StudyType.ChestXray,
      studyDate: at.toISOString().slice(0, 10),
      mimeType: StudyFormat.Png,
      sizeBytes: SEED_CHEST_XRAY_PNG.length,
      storageKey
    })
    .returning({ id: attachedStudies.id });

  context.uploads.push({ key: storageKey, content: SEED_CHEST_XRAY_PNG });
  const isCompleted = status === AiImageInterpretationStatus.Completed;

  const [interpretation] = await context.transaction
    .insert(aiImageInterpretations)
    .values({
      attachedStudyId: study!.id,
      status,
      model: isCompleted ? 'medgemma-4b-it' : null,
      modelVersion: isCompleted ? 'mock' : null,
      interpretation: isCompleted ? COMPLETED_INTERPRETATION : null
    })
    .returning({ id: aiImageInterpretations.id });

  return interpretation!.id;
};

export const insertPatientRow = async (
  context: SeedContext,
  patient: Pick<SeedPatient, 'index' | 'firstName' | 'sex'>
) => {
  const identity = patientIdentity(patient);
  const userId = await insertUser(context, {
    role: UserRole.Patient,
    firstName: patient.firstName,
    lastName: identity.lastName,
    email: identity.email
  });
  const [patientRow] = await context.transaction
    .insert(patients)
    .values({
      userId,
      dni: identity.dni,
      dniIndex: identity.dni,
      birthDate: identity.birthDate,
      sex: patient.sex,
      phone: identity.phone,
      hceId: identity.hceId
    })
    .returning({ id: patients.id });

  return patientRow!.id;
};
