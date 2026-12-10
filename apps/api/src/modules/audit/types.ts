import type { User } from '@clinai/domain';

export type AuditAction =
  | 'login_succeeded'
  | 'login_failed'
  | 'login_platform_denied'
  | 'login_while_blocked'
  | 'account_temporarily_blocked'
  | 'refresh_token_reused'
  | 'logout'
  | 'appointment_read'
  | 'appointment_read_denied'
  | 'appointment_list_read'
  | 'appointment_list_denied'
  | 'appointment_record_read'
  | 'appointment_record_denied'
  | 'appointment_conversation_read'
  | 'appointment_conversation_denied'
  | 'appointment_hce_history_read'
  | 'appointment_hce_history_denied'
  | 'pre_consultation_list_read'
  | 'pre_consultation_list_denied'
  | 'ai_consent_accepted'
  | 'ai_consent_rejected'
  | 'ai_consent_denied'
  | 'anamnesis_conversation_read'
  | 'anamnesis_answer_recorded'
  | 'anamnesis_denied'
  | 'anamnesis_follow_up_retried'
  | 'anamnesis_follow_up_skipped'
  | 'summary_read'
  | 'summary_corrections_applied'
  | 'summary_confirmed'
  | 'summary_denied'
  | 'studies_read'
  | 'study_uploaded'
  | 'study_removed'
  | 'study_denied'
  | 'study_content_read'
  | 'study_analysis_completed'
  | 'study_analysis_unsupported'
  | 'study_analysis_failed'
  | 'study_analysis_discarded'
  | 'diagnosis_read'
  | 'diagnosis_draft_saved'
  | 'diagnosis_sealed'
  | 'diagnosis_denied'
  | 'doctor_ai_comparison_ready'
  | 'doctor_ai_comparison_failed'
  | 'ai_analysis_read'
  | 'ai_analysis_denied'
  | 'concordance_evaluated'
  | 'indicators_read'
  | 'indicator_cases_read'
  | 'indicators_exported'
  | 'indicators_denied';

export interface AuditEventInput {
  userId: User['id'] | null;
  action: AuditAction;
  entityType: string;
  entityId: string | null;
  ipAddress: string | null;
  device: string | null;
  details?: Record<string, unknown>;
}
