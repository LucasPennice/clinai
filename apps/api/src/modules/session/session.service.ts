import { randomUUID } from 'node:crypto';
import { REFRESH_TOKEN_TTL_DAYS } from '@clinai/config';
import type { ClientPlatform, User } from '@clinai/domain';
import { generateOpaqueToken, hashOpaqueToken } from '@backend/infra/crypto.ts';
import { runInTransaction } from '@backend/infra/db.ts';
import { sessionRepository } from './session.repository.ts';
import type { IssuedRefreshToken, StoredSession } from './types.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

const issueToken = (at: Date) => {
  const refreshToken = generateOpaqueToken();

  return {
    refreshToken,
    tokenHash: hashOpaqueToken(refreshToken),
    expiresAt: new Date(at.getTime() + REFRESH_TOKEN_TTL_DAYS * DAY_MS)
  };
};

const start = async (
  props: { userId: User['id']; platform: ClientPlatform },
  at: Date
): Promise<IssuedRefreshToken> => {
  const { refreshToken, tokenHash, expiresAt } = issueToken(at);

  await sessionRepository.insert({ ...props, familyId: randomUUID(), tokenHash, expiresAt });

  return { refreshToken, expiresAt };
};

const findByRefreshToken = (refreshToken: string) =>
  sessionRepository.findByTokenHash(hashOpaqueToken(refreshToken));

const rotate = (session: StoredSession, at: Date) =>
  runInTransaction(async (transaction): Promise<IssuedRefreshToken | null> => {
    const rotated = await sessionRepository.markRotatedIfCurrent(session.id, at, transaction);

    if (!rotated) return null;

    const { refreshToken, tokenHash, expiresAt } = issueToken(at);

    await sessionRepository.insert(
      {
        userId: session.userId,
        familyId: session.familyId,
        platform: session.platform,
        tokenHash,
        expiresAt
      },
      transaction
    );

    return { refreshToken, expiresAt };
  });

export const sessionService = {
  start,
  findByRefreshToken,
  rotate,
  revokeFamily: sessionRepository.revokeFamily
};
