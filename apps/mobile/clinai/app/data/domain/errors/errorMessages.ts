import { AppErrorCode } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { errors } = getTranslations('errors');

export const errorMessages: Record<AppErrorCode, string> = {
  [AppErrorCode.UNAUTHORIZED]: errors.unauthorized,
  [AppErrorCode.FORBIDDEN]: errors.forbidden,
  [AppErrorCode.NOT_FOUND]: errors.notFound,
  [AppErrorCode.BAD_REQUEST]: errors.badRequest,
  [AppErrorCode.SCHEMA_ERROR]: errors.schemaError,
  [AppErrorCode.CONFLICT]: errors.conflict,
  [AppErrorCode.INTERNAL_ERROR]: errors.internalError,
  [AppErrorCode.SERVICE_UNAVAILABLE]: errors.serviceUnavailable,
  [AppErrorCode.UNKNOWN_ERROR]: errors.unknownError,
  [AppErrorCode.NETWORK_ERROR]: errors.networkError,
  [AppErrorCode.REQUEST_CANCELED]: errors.requestCanceled,
  [AppErrorCode.INVALID_CREDENTIALS]: errors.invalidCredentials,
  [AppErrorCode.ACCOUNT_TEMPORARILY_BLOCKED]: errors.accountTemporarilyBlocked,
  [AppErrorCode.SESSION_EXPIRED]: errors.sessionExpired,
  [AppErrorCode.PLATFORM_NOT_ALLOWED]: errors.platformNotAllowed,
  [AppErrorCode.APPOINTMENT_NOT_OWNED]: errors.appointmentNotOwned
};
