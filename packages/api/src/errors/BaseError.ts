import { AppErrorCode } from '@clinai/domain';
import { HttpStatus } from '@clinai/config';

export interface ValidationErrorData {
  fields: Record<string, string>;
}

const HTTP_STATUS_DEFAULT_CODE: Partial<Record<HttpStatus, AppErrorCode>> = {
  [HttpStatus.BadRequest]: AppErrorCode.BAD_REQUEST,
  [HttpStatus.Unauthorized]: AppErrorCode.UNAUTHORIZED,
  [HttpStatus.Forbidden]: AppErrorCode.FORBIDDEN,
  [HttpStatus.NotFound]: AppErrorCode.NOT_FOUND,
  [HttpStatus.Conflict]: AppErrorCode.CONFLICT,
  [HttpStatus.ClientClosedRequest]: AppErrorCode.REQUEST_CANCELED,
  [HttpStatus.InternalServerError]: AppErrorCode.INTERNAL_ERROR,
  [HttpStatus.ServiceUnavailable]: AppErrorCode.SERVICE_UNAVAILABLE
};

export class BaseError<TData = unknown> extends Error {
  code: AppErrorCode;

  httpStatus: HttpStatus;

  data?: TData;

  constructor(httpStatus: HttpStatus, code?: AppErrorCode, data?: TData, options?: ErrorOptions) {
    const resolvedCode = code ?? HTTP_STATUS_DEFAULT_CODE[httpStatus] ?? AppErrorCode.UNKNOWN_ERROR;
    super(resolvedCode, options);
    this.httpStatus = httpStatus;
    this.code = resolvedCode;
    this.data = data;
  }
}
