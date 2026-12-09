import type { NextFunction, Request, Response } from 'express';
import type { OriginLocals } from '@backend/middleware/types.ts';

const MAX_DEVICE_LENGTH = 255;

export const originMiddleware = (
  request: Request,
  response: Response<unknown, OriginLocals>,
  next: NextFunction
) => {
  response.locals.origin = {
    ipAddress: request.ip ?? null,
    device: request.get('user-agent')?.slice(0, MAX_DEVICE_LENGTH) ?? null
  };
  next();
};
