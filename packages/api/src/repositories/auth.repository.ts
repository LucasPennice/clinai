import type { LoginResponseDto, SessionTokensDto } from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type {
  LoginRequest,
  LogoutRequest,
  RefreshSessionRequest
} from '../schemas/auth.schemas.ts';

export const createAuthRepository = (http: HttpService) => ({
  login: (data: LoginRequest) => http.post<LoginResponseDto>(endpoints.auth.login, data),

  refresh: (data: RefreshSessionRequest) =>
    http.post<SessionTokensDto>(endpoints.auth.refresh, data),

  logout: (data: LogoutRequest) => http.post<void>(endpoints.auth.logout, data)
});

export type AuthRepository = ReturnType<typeof createAuthRepository>;
