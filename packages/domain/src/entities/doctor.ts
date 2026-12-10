import type { Specialty } from './specialty.ts';
import type { User } from './user.ts';

export interface Doctor {
  id: string;

  userId: User['id'];

  licenseNumber: string;

  specialtyIds: Specialty['id'][];

  externalId: string;
}
