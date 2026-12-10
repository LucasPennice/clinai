import type { NextFunction, Request, Response } from 'express';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { respond } from '@backend/respond.ts';

export const notFoundMiddleware = () => {
  throw new BaseError(HttpStatus.NotFound, AppErrorCode.NOT_FOUND);
};

const BODY_PARSER_CLIENT_ERRORS = new Set(['entity.parse.failed', 'entity.too.large']);

const isBodyParserClientError = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  'type' in error &&
  typeof error.type === 'string' &&
  BODY_PARSER_CLIENT_ERRORS.has(error.type);

export const errorMiddleware = (
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
) => {
  respond.error(
    response,
    isBodyParserClientError(error)
      ? new BaseError(HttpStatus.BadRequest, AppErrorCode.BAD_REQUEST, undefined, { cause: error })
      : error
  );
};
