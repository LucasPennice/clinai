import type { ClientPlatform, User } from '@clinai/domain';

export interface StoredSession {
  id: string;
  userId: User['id'];
  familyId: string;
  platform: ClientPlatform;
  expiresAt: Date;
  rotatedAt: Date | null;
  revokedAt: Date | null;
}

export interface IssuedRefreshToken {
  refreshToken: string;
  expiresAt: Date;
}
