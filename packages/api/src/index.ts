export { createApiClient } from './client.ts';
export type { ApiClient, ApiClientConfig } from './client.ts';

export type {
  SessionConfig,
  SessionStorage,
  RefreshAccessToken,
  SignInCredentials,
  StartSession
} from './session/types.ts';

export { BaseError } from './errors/BaseError.ts';
export type { ValidationErrorData } from './errors/BaseError.ts';

export type { HttpService, RequestConfig, UploadProgressEvent } from './http/types.ts';

export type { ErrorResponse, Pagination, PaginatedResponse } from './types.ts';

export {
  MIN_PAGINATION_LIMIT,
  MAX_PAGINATION_LIMIT,
  MIN_PAGINATION_OFFSET
} from './constants/general.ts';

export { validIdSchema, paginationQuerySchema } from './schemas/utils.schema.ts';
export type { ValidId, PaginationQuery } from './schemas/utils.schema.ts';

export { loginSchema, logoutSchema, refreshSessionSchema } from './schemas/auth.schemas.ts';
export type { LoginRequest, LogoutRequest, RefreshSessionRequest } from './schemas/auth.schemas.ts';

export { agendaQuerySchema, appointmentParamsSchema } from './schemas/appointment.schemas.ts';

export {
  DEFAULT_ICD10_SEARCH_LIMIT,
  MAX_ICD10_QUERY_LENGTH,
  MAX_ICD10_SEARCH_LIMIT,
  icd10SearchQuerySchema
} from './schemas/icd10.schemas.ts';
export type { Icd10SearchQuery, Icd10SearchQueryInput } from './schemas/icd10.schemas.ts';

export {
  MAX_DIAGNOSIS_NOTE_LENGTH,
  MAX_ICD10_CODE_LENGTH,
  MAX_STUDY_FINDING_LENGTH
} from './constants/diagnosis.ts';
export { saveDiagnosisDraftSchema } from './schemas/diagnosis.schemas.ts';
export {
  LOW_CONCORDANCE_MIN_EVALUATIONS,
  LOW_CONCORDANCE_PERIOD_DAYS,
  LOW_CONCORDANCE_THRESHOLD_PERCENT,
  MAX_CONCORDANCE_COMMENT_LENGTH
} from './constants/aiAnalysis.ts';
export {
  concordanceEvaluationParamsSchema,
  recordConcordanceEvaluationSchema
} from './schemas/aiAnalysis.schemas.ts';
export type {
  ConcordanceEvaluationParams,
  RecordConcordanceEvaluationInput,
  RecordConcordanceEvaluationRequest
} from './schemas/aiAnalysis.schemas.ts';
export type {
  SaveDiagnosisDraftInput,
  SaveDiagnosisDraftRequest
} from './schemas/diagnosis.schemas.ts';
export type {
  AgendaQuery,
  AgendaQueryInput,
  AppointmentParams
} from './schemas/appointment.schemas.ts';

export {
  MAX_ANSWER_TEXT_LENGTH,
  MAX_CONSENT_TEXT_VERSION_LENGTH,
  MAX_SCALE_VALUE,
  MIN_SCALE_VALUE
} from './constants/anamnesis.ts';

export {
  acceptAiConsentSchema,
  anamnesisAnswerSchema,
  pendingFollowUpActionSchema,
  preConsultationParamsSchema,
  rejectAiConsentSchema
} from './schemas/preConsultation.schemas.ts';
export type {
  AcceptAiConsentRequest,
  AnamnesisAnswerRequest,
  PendingFollowUpActionRequest,
  PreConsultationParams,
  RejectAiConsentRequest
} from './schemas/preConsultation.schemas.ts';

export {
  MAX_SUMMARY_CORRECTION_BATCHES,
  MAX_SUMMARY_CORRECTION_TEXT_LENGTH
} from './constants/summary.ts';

export { applySummaryCorrectionsSchema, confirmSummarySchema } from './schemas/summary.schemas.ts';
export type {
  ApplySummaryCorrectionsRequest,
  ConfirmSummaryRequest
} from './schemas/summary.schemas.ts';

export {
  UPLOAD_STUDY_FILE_FIELD,
  studyContentParamsSchema,
  studyParamsSchema,
  uploadStudyFieldsSchema
} from './schemas/study.schemas.ts';
export type { StudyParams, UploadStudyFields } from './schemas/study.schemas.ts';

export {
  LOW_CONCORDANCE_INDICATOR_MIN_EVALUATIONS,
  LOW_CONCORDANCE_INDICATOR_THRESHOLD_PERCENT,
  MAX_INDICATOR_RANGE_DAYS
} from './constants/indicators.ts';
export { indicatorCasesParamsSchema, indicatorsQuerySchema } from './schemas/indicators.schemas.ts';
export type {
  IndicatorCasesParams,
  IndicatorsQuery,
  IndicatorsQueryInput
} from './schemas/indicators.schemas.ts';
