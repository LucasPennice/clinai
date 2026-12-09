import type { StoredSession } from './types.ts';

const wasAlreadyUsed = (session: StoredSession) =>
  session.rotatedAt !== null || session.revokedAt !== null;

const isExpired = (session: StoredSession, at: Date) => session.expiresAt.getTime() <= at.getTime();

export const sessionChecker = { wasAlreadyUsed, isExpired };
