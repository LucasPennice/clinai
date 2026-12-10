import type { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import type { Response } from 'express';
import type { z } from 'zod';
import { BaseError } from '@clinai/api';
import { HttpStatus, REFRESH_TOKEN_COOKIE, endpoints } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { parseZodError, tryCatch } from '@clinai/utils';
import { env } from '@backend/infra/env.ts';

const { errors } = getTranslations('errors');

const errorMessages: Record<string, string> = errors;

const messageKey = (code: AppErrorCode) =>
  code.toLowerCase().replace(/_([a-z])/g, (_match, letter: string) => letter.toUpperCase());

const toBaseError = (error: unknown) =>
  error instanceof BaseError
    ? error
    : new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR, undefined, {
        cause: error
      });

const refreshCookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: 'strict' as const,
  path: endpoints.auth.base
};

export const respond = {
  ok: <T>(response: Response, body: T, status: HttpStatus = HttpStatus.Ok) =>
    response.status(status).json(body),

  noContent: (response: Response) => response.status(HttpStatus.NoContent).end(),

  csv: (response: Response, file: { fileName: string; content: string }) =>
    response
      .status(HttpStatus.Ok)
      .set({
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="${file.fileName}"`,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      })
      .send(file.content),

  stream: async (
    response: Response,
    file: { contentType: string; contentLength: number; content: Readable }
  ) => {
    response.status(HttpStatus.Ok).set({
      'Content-Type': file.contentType,
      'Content-Length': String(file.contentLength),
      'Content-Disposition': 'inline',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });

    const [, error] = await tryCatch(pipeline(file.content, response));

    if (error) console.error(error);
  },

  error: (response: Response, error: unknown) => {
    const baseError = toBaseError(error);

    if (baseError.httpStatus >= HttpStatus.InternalServerError) {
      console.error(baseError.cause ?? baseError);

      return response
        .status(baseError.httpStatus)
        .json({ code: baseError.code, httpStatus: baseError.httpStatus });
    }

    return response.status(baseError.httpStatus).json({
      code: baseError.code,
      message: errorMessages[messageKey(baseError.code)] ?? errors.unknownError,
      data: baseError.data ?? null
    });
  },

  setRefreshCookie: (response: Response, refreshToken: string, expiresAt: Date) =>
    response.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
      ...refreshCookieOptions,
      expires: expiresAt
    }),

  clearRefreshCookie: (response: Response) =>
    response.clearCookie(REFRESH_TOKEN_COOKIE, refreshCookieOptions),

  rawBodyOrThrow: (body: unknown): Buffer => {
    if (!Buffer.isBuffer(body))
      throw new BaseError(HttpStatus.BadRequest, AppErrorCode.BAD_REQUEST);

    return body;
  },

  parseOrThrow: <TSchema extends z.ZodType>(schema: TSchema, input: unknown): z.infer<TSchema> => {
    const parsed = schema.safeParse(input);

    if (!parsed.success) {
      throw new BaseError(
        HttpStatus.BadRequest,
        AppErrorCode.SCHEMA_ERROR,
        parseZodError(parsed.error)
      );
    }

    return parsed.data;
  }
};
