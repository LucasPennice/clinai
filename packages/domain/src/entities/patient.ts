import type { User } from './user.ts';

export enum Sex {
  Female = 'female',
  Male = 'male',
  Other = 'other'
}

export interface Patient {
  id: string;

  userId: User['id'];

  dni: string;

  birthDate: string;

  sex: Sex;

  phone: string | null;

  hceId: string | null;
}
