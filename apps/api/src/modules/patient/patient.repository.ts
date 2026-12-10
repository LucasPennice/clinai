import { eq } from 'drizzle-orm';
import type { Patient } from '@clinai/domain';
import { db } from '@backend/infra/db.ts';
import { patients } from '@backend/schema/index.ts';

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

export const patientRepository = { findByDni };
