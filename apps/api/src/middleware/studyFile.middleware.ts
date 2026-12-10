import type { NextFunction, Request, Response } from 'express';
import multer, { MulterError } from 'multer';
import { BaseError, UPLOAD_STUDY_FILE_FIELD } from '@clinai/api';
import { HttpStatus, MAX_STUDY_FILE_SIZE_BYTES } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';

const STUDY_UPLOAD_FIELDS = 3;

const parseStudyFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_STUDY_FILE_SIZE_BYTES, files: 1, fields: STUDY_UPLOAD_FIELDS }
}).single(UPLOAD_STUDY_FILE_FIELD);

const toUploadError = (error: unknown) => {
  if (!(error instanceof MulterError)) return error;

  return error.code === 'LIMIT_FILE_SIZE'
    ? new BaseError(HttpStatus.PayloadTooLarge, AppErrorCode.STUDY_FILE_TOO_LARGE, undefined, {
        cause: error
      })
    : new BaseError(HttpStatus.BadRequest, AppErrorCode.BAD_REQUEST, undefined, { cause: error });
};

export const studyFileMiddleware = (request: Request, response: Response, next: NextFunction) =>
  parseStudyFile(request, response, (error?: unknown) =>
    next(error === undefined ? undefined : toUploadError(error))
  );
