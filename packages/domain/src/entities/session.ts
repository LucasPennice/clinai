export enum ClientPlatform {
  Ios = 'ios',
  Android = 'android',
  Web = 'web'
}

import type { User } from './user.ts';

export interface SessionTokensDto {
  accessToken: string;

  refreshToken?: string;
}

export interface SessionUserDto {
  id: User['id'];

  role: User['role'];

  firstName: User['firstName'];

  lastName: User['lastName'];

  specialtyNames: string[];
}

export interface LoginResponseDto {
  tokens: SessionTokensDto;

  user: SessionUserDto;
}
