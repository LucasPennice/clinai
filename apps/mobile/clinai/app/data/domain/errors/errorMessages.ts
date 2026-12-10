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
  [AppErrorCode.APPOINTMENT_NOT_OWNED]: errors.appointmentNotOwned,
  [AppErrorCode.PRE_CONSULTATION_NOT_OWNED]: errors.preConsultationNotOwned,
  [AppErrorCode.PRE_CONSULTATION_NOT_ENABLED]: errors.preConsultationNotEnabled,
  [AppErrorCode.PRE_CONSULTATION_CLOSED]: errors.preConsultationClosed,
  [AppErrorCode.AI_CONSENT_ALREADY_DECIDED]: errors.aiConsentAlreadyDecided,
  [AppErrorCode.AI_CONSENT_REQUIRED]: errors.aiConsentRequired,
  [AppErrorCode.INVALID_ANSWER_FOR_NODE]: errors.invalidAnswerForNode,
  [AppErrorCode.FOLLOW_UP_LIMIT_REACHED]: errors.followUpLimitReached,
  [AppErrorCode.NO_PENDING_FOLLOW_UP]: errors.noPendingFollowUp,
  [AppErrorCode.SUMMARY_CORRECTION_LIMIT_REACHED]: errors.summaryCorrectionLimitReached,
  [AppErrorCode.SUMMARY_NOT_READY]: errors.summaryNotReady,
  [AppErrorCode.SUMMARY_ALREADY_CONFIRMED]: errors.summaryAlreadyConfirmed,
  [AppErrorCode.STUDY_FORMAT_NOT_ACCEPTED]: errors.studyFormatNotAccepted,
  [AppErrorCode.STUDY_FILE_TOO_LARGE]: errors.studyFileTooLarge,
  [AppErrorCode.STUDY_LIMIT_REACHED]: errors.studyLimitReached,
  [AppErrorCode.STUDY_DATE_IN_FUTURE]: errors.studyDateInFuture,
  [AppErrorCode.STUDY_REMOVED]: errors.studyRemoved,
  [AppErrorCode.DIAGNOSIS_SEALED]: errors.diagnosisSealed,
  [AppErrorCode.DIAGNOSIS_BEFORE_APPOINTMENT_DAY]: errors.diagnosisBeforeAppointmentDay,
  [AppErrorCode.ICD10_CODE_NOT_FOUND]: errors.icd10CodeNotFound,
  [AppErrorCode.AI_INTERPRETATION_LOCKED]: errors.aiInterpretationLocked,
  [AppErrorCode.CONCORDANCE_ALREADY_EVALUATED]: errors.concordanceAlreadyEvaluated
};
