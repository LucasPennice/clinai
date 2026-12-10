import { pgEnum } from 'drizzle-orm/pg-core';
import {
  AiFollowUpStatus,
  AiImageInterpretationStatus,
  AnamnesisMessageKind,
  AnamnesisMessageSender,
  AiUsageSource,
  AppointmentStatus,
  ClientPlatform,
  ConcordanceRating,
  DoctorAiComparisonStatus,
  DiagnosisStatus,
  PlainLanguageSummarySection,
  PreConsultationStatus,
  PreConsultationSummaryStatus,
  QuestionNodeType,
  QuestionTreeStatus,
  StudyFormat,
  StudyType,
  UrgencySource,
  UserRole,
  UserStatus
} from '@clinai/domain';

export const userRole = pgEnum('user_role', UserRole);
export const userStatus = pgEnum('user_status', UserStatus);
export const appointmentStatus = pgEnum('appointment_status', AppointmentStatus);
export const preConsultationStatus = pgEnum('pre_consultation_status', PreConsultationStatus);
export const urgencySource = pgEnum('urgency_source', UrgencySource);
export const questionTreeStatus = pgEnum('question_tree_status', QuestionTreeStatus);
export const questionNodeType = pgEnum('question_node_type', QuestionNodeType);
export const anamnesisMessageSender = pgEnum('anamnesis_message_sender', AnamnesisMessageSender);
export const anamnesisMessageKind = pgEnum('anamnesis_message_kind', AnamnesisMessageKind);
export const aiFollowUpStatus = pgEnum('ai_follow_up_status', AiFollowUpStatus);
export const summaryStatus = pgEnum(
  'pre_consultation_summary_status',
  PreConsultationSummaryStatus
);
export const plainLanguageSummarySection = pgEnum(
  'plain_language_summary_section',
  PlainLanguageSummarySection
);
export const studyType = pgEnum('study_type', StudyType);
export const studyFormat = pgEnum('study_format', StudyFormat);
export const aiImageInterpretationStatus = pgEnum(
  'ai_image_interpretation_status',
  AiImageInterpretationStatus
);
export const diagnosisStatus = pgEnum('diagnosis_status', DiagnosisStatus);
export const concordanceRating = pgEnum('concordance_rating', ConcordanceRating);
export const doctorAiComparisonStatus = pgEnum(
  'doctor_ai_comparison_status',
  DoctorAiComparisonStatus
);
export const aiUsageSource = pgEnum('ai_usage_source', AiUsageSource);
export const clientPlatform = pgEnum('client_platform', ClientPlatform);
export const externalAppointmentStatus = pgEnum('external_appointment_status', [
  'scheduled',
  'cancelled',
  'in_attention',
  'attended'
]);
export const appointmentEventOutcome = pgEnum('appointment_event_outcome', [
  'applied',
  'ignored',
  'unknown_reference'
]);
