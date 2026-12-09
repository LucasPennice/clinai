import { eq } from 'drizzle-orm';
import type { Doctor, Patient, User } from '@clinai/domain';
import { db } from '@backend/infra/db.ts';
import { doctors, patients, users } from '@backend/schema/index.ts';

export interface UserIdentity {
  id: User['id'];
  role: User['role'];
  status: User['status'];
  doctorId: Doctor['id'] | null;
  patientId: Patient['id'] | null;
}

export const findUserIdentity = async (userId: User['id']): Promise<UserIdentity | null> => {
  const [row] = await db
    .select({
      id: users.id,
      role: users.role,
      status: users.status,
      doctorId: doctors.id,
      patientId: patients.id
    })
    .from(users)
    .leftJoin(doctors, eq(doctors.userId, users.id))
    .leftJoin(patients, eq(patients.userId, users.id))
    .where(eq(users.id, userId));

  return row ?? null;
};
