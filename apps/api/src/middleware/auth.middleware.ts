import type { NextFunction, Request, Response } from 'express';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, UserStatus } from '@clinai/domain';
import { verifyAccessToken } from '@backend/infra/accessToken.ts';
import { findUserIdentity } from '@backend/infra/identity/findUserIdentity.ts';
import type { ActorLocals, AuthLocals } from '@backend/middleware/types.ts';

const BEARER_PREFIX = 'Bearer ';

const unauthorized = () => new BaseError(HttpStatus.Unauthorized, AppErrorCode.UNAUTHORIZED);

export const authMiddleware = async (
  request: Request,
  response: Response<unknown, AuthLocals>,
  next: NextFunction
) => {
  const header = request.get('authorization') ?? '';
  const authUser = header.startsWith(BEARER_PREFIX)
    ? await verifyAccessToken(header.slice(BEARER_PREFIX.length))
    : null;

  if (!authUser) throw unauthorized();

  response.locals.authUser = authUser;
  next();
};

export const identityMiddleware = async (
  _request: Request,
  response: Response<unknown, ActorLocals>,
  next: NextFunction
) => {
  const identity = await findUserIdentity(response.locals.authUser.id);

  if (!identity || identity.status !== UserStatus.Active) throw unauthorized();

  response.locals.actor = {
    user: { id: identity.id, role: identity.role },
    doctorId: identity.doctorId,
    patientId: identity.patientId,
    origin: response.locals.origin
  };
  next();
};
