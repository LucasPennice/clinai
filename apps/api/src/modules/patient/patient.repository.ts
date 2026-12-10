import { eq } from 'drizzle-orm';
import type { Patient } from '@clinai/domain';
import { db } from '@backend/infra/db.ts';
import { patients, users } from '@backend/schema/index.ts';
import type { PatientIdentity } from './types.ts';

const findByDni = async (dni: Patient['dni']): Promise<Patient | null> => {
  const [row] = await db
    .select({
      id: patients.id,
      userId: patients.userId,
      dni: patients.dni,
      birthDate: patients.birthDate,
      sex: patients.sex,
      phone: patients.phone,
      hceId: patients.hceId
    })
    .from(patients)
    .where(eq(patients.dniIndex, dni));

  return row ?? null;
};

const findIdentity = async (patientId: Patient['id']): Promise<PatientIdentity | null> => {
  const [row] = await db
    .select({
      firstName: users.firstName,
      lastName: users.lastName,
      email: users.email,
      dni: patients.dni,
      birthDate: patients.birthDate,
      phone: patients.phone,
      hceId: patients.hceId
    })
    .from(patients)
    .innerJoin(users, eq(users.id, patients.userId))
    .where(eq(patients.id, patientId));

  return row ?? null;
};

export const patientRepository = { findByDni, findIdentity };
