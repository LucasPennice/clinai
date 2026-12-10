import type { Doctor, Patient, User } from '@clinai/domain';

export interface AuthUser {
  id: User['id'];
  role: User['role'];
}

export interface RequestOrigin {
  ipAddress: string | null;
  device: string | null;
}

export interface Actor {
  user: AuthUser;
  doctorId: Doctor['id'] | null;
  patientId: Patient['id'] | null;
  origin: RequestOrigin;
}
