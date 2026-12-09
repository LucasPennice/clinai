import type { Actor, AuthUser, RequestOrigin } from '@backend/infra/identity/types.ts';

export interface OriginLocals {
  origin: RequestOrigin;
}

export interface AuthLocals extends OriginLocals {
  authUser: AuthUser;
}

export interface ActorLocals extends AuthLocals {
  actor: Actor;
}
