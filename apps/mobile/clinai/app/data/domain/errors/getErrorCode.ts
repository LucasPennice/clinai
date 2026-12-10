import { BaseError } from '@clinai/api';
import { AppErrorCode } from '@clinai/domain';

export const getErrorCode = (error: unknown) =>
  error instanceof BaseError ? error.code : AppErrorCode.UNKNOWN_ERROR;
