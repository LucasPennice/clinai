import { eq, sql } from 'drizzle-orm';
import type { SessionUserDto, User } from '@clinai/domain';
import { db } from '@backend/infra/db.ts';
import { users } from '@backend/schema/index.ts';
import type { LoginCandidate } from './types.ts';

const findSessionUserById = async (userId: User['id']): Promise<SessionUserDto | null> => {
  const [row] = await db
    .select({
      id: users.id,
      role: users.role,
      firstName: users.firstName,
      lastName: users.lastName
    })
    .from(users)
    .where(eq(users.id, userId));

  return row ?? null;
};

const findLoginCandidateByEmail = async (email: User['email']): Promise<LoginCandidate | null> => {
  const [row] = await db
    .select({
      id: users.id,
      role: users.role,
      status: users.status,
      firstName: users.firstName,
      lastName: users.lastName,
      passwordHash: users.passwordHash,
      blockedUntil: users.blockedUntil
    })
    .from(users)
    .where(eq(users.emailIndex, email));

  return row ?? null;
};

const registerFailedLogin = async (
  userId: User['id'],
  props: { maxAttempts: number; blockUntil: Date }
) => {
  const reachesLimit = sql`${users.failedLoginAttempts} + 1 >= ${props.maxAttempts}`;

  const [row] = await db
    .update(users)
    .set({
      failedLoginAttempts: sql`case when ${reachesLimit} then 0 else ${users.failedLoginAttempts} + 1 end`,
      blockedUntil: sql`case when ${reachesLimit} then ${props.blockUntil.toISOString()}::timestamptz else ${users.blockedUntil} end`
    })
    .where(eq(users.id, userId))
    .returning({ blockedUntil: users.blockedUntil });

  return row?.blockedUntil ?? null;
};

const registerSuccessfulLogin = async (userId: User['id'], at: Date) => {
  await db
    .update(users)
    .set({ failedLoginAttempts: 0, blockedUntil: null, lastAccessAt: at })
    .where(eq(users.id, userId));
};

export const userRepository = {
  findSessionUserById,
  findLoginCandidateByEmail,
  registerFailedLogin,
  registerSuccessfulLogin
};
