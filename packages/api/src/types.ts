import type { AppErrorCode } from '@clinai/domain';
import type { HttpStatus } from '@clinai/config';

export interface ErrorResponse {
  code: AppErrorCode;

  httpStatus: HttpStatus;

  message?: string;

  data?: unknown;
}

export interface Pagination {
  total: number;

  limit: number;

  offset: number;
}

export interface PaginatedResponse<T> extends Pagination {
  data: T[];
}
