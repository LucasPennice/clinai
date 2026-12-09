export enum UserRole {
  Patient = 'patient',
  Doctor = 'doctor',
  Admin = 'admin'
}

export enum UserStatus {
  Active = 'active',
  Blocked = 'blocked',
  Inactive = 'inactive'
}

export interface User {
  id: string;

  role: UserRole;

  status: UserStatus;

  firstName: string;

  lastName: string;

  email: string;

  lastAccessAt: string | null;

  createdAt: string;
}
