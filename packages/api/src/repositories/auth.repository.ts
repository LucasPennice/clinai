import type { SessionTokensDto } from '@clinai/domain';
import { endpoints } from '@clinai/config';

import type { HttpService } from '../http/types.ts';
import type { RefreshSessionRequest } from '../schemas/auth.schemas.ts';

export const createAuthRepository = (http: HttpService) => ({
  refresh: (data: RefreshSessionRequest) =>
    http.post<SessionTokensDto>(endpoints.auth.refresh, data)
});

export type AuthRepository = ReturnType<typeof createAuthRepository>;
