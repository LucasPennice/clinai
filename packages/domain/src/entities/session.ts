export enum ClientPlatform {
  Ios = 'ios',
  Web = 'web'
}

export interface SessionTokensDto {
  accessToken: string;

  refreshToken?: string;
}
