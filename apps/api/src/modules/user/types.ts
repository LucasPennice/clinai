import type { User } from '@clinai/domain';

export interface LoginCandidate {
  id: User['id'];
  role: User['role'];
  status: User['status'];
  firstName: User['firstName'];
  lastName: User['lastName'];
  passwordHash: string;
  blockedUntil: Date | null;
}
