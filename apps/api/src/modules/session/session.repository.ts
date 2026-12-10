import { and, eq, isNull } from 'drizzle-orm';
import type { ClientPlatform, User } from '@clinai/domain';
import { db, type Transaction } from '@backend/infra/db.ts';
import { sessions } from '@backend/schema/index.ts';
import type { StoredSession } from './types.ts';

const insert = async (
  values: {
    userId: User['id'];
    familyId: string;
    tokenHash: string;
    platform: ClientPlatform;
    expiresAt: Date;
  },
  transaction: Transaction | typeof db = db
) => {
  await transaction.insert(sessions).values(values);
};

const findByTokenHash = async (tokenHash: string): Promise<StoredSession | null> => {
  const [row] = await db
    .select({
      id: sessions.id,
      userId: sessions.userId,
      familyId: sessions.familyId,
      platform: sessions.platform,
      expiresAt: sessions.expiresAt,
      rotatedAt: sessions.rotatedAt,
      revokedAt: sessions.revokedAt
    })
    .from(sessions)
    .where(eq(sessions.tokenHash, tokenHash));

  return row ?? null;
};

const markRotatedIfCurrent = async (sessionId: string, at: Date, transaction: Transaction) => {
  const rows = await transaction
    .update(sessions)
    .set({ rotatedAt: at })
    .where(and(eq(sessions.id, sessionId), isNull(sessions.rotatedAt), isNull(sessions.revokedAt)))
    .returning({ id: sessions.id });

  return rows.length === 1;
};

const revokeFamily = async (familyId: string, at: Date) => {
  await db
    .update(sessions)
    .set({ revokedAt: at })
    .where(and(eq(sessions.familyId, familyId), isNull(sessions.revokedAt)));
};

export const sessionRepository = { insert, findByTokenHash, markRotatedIfCurrent, revokeFamily };
