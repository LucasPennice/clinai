export { UserRole, UserStatus } from './entities/user.ts';
export type { User } from './entities/user.ts';

export { Sex } from './entities/patient.ts';
export type { Patient } from './entities/patient.ts';

export type { Doctor } from './entities/doctor.ts';
export type { Specialty } from './entities/specialty.ts';

export { AppointmentStatus } from './entities/appointment.ts';
export type {
  Appointment,
  AppointmentDetailDto,
  AppointmentPreConsultationDto
} from './entities/appointment.ts';

export { AgendaFilter, DoctorPreConsultationStatus } from './entities/doctorAgenda.ts';
export type {
  AttentionStatus,
  DoctorAgendaAppointmentDto,
  DoctorAgendaDto,
  DoctorAgendaPatientDto
} from './entities/doctorAgenda.ts';

export { QuestionTreeStatus, QuestionNodeType } from './entities/questionTree.ts';
export type { QuestionTree, QuestionNode, QuestionNodeOption } from './entities/questionTree.ts';

export {
  PreConsultationStatus,
  UrgencySource,
  AiConsentDecision
} from './entities/preConsultation.ts';
export type {
  PreConsultation,
  AiConsent,
  PatientPreConsultationDto
} from './entities/preConsultation.ts';

export { AnamnesisMessageSender, AnamnesisMessageKind } from './entities/anamnesisMessage.ts';
export type { AnamnesisMessage } from './entities/anamnesisMessage.ts';

export {
  AiFollowUpStatus,
  CurrentQuestionKind,
  PendingAiFollowUpStatus
} from './entities/anamnesisConversation.ts';
export type {
  AiFollowUpQuestion,
  AnamnesisConversationDto,
  AnamnesisMessageDto,
  AnamnesisProgressDto,
  AiFollowUpQuestionDto,
  CurrentQuestionDto,
  PendingAiFollowUpDto,
  QuestionNodeOptionDto,
  TreeNodeQuestionDto
} from './entities/anamnesisConversation.ts';

export {
  PlainLanguageSummarySection,
  PreConsultationSummaryStatus
} from './entities/preConsultationSummary.ts';
export type {
  DoctorSummaryContent,
  HcePatientDiscrepancy,
  PatientSummaryDto,
  PlainLanguageSummaryContent,
  PreConsultationSummary,
  PreConsultationSummaryVersion,
  SummaryAlarmSymptom,
  SummaryCorrection,
  SummaryCorrectionDto,
  SummarySymptom
} from './entities/preConsultationSummary.ts';

export { StudyFormat, StudyType } from './entities/attachedStudy.ts';
export type {
  AttachedStudyForDoctorDto,
  DoctorAppointmentRecordDto,
  DoctorConversationDto,
  DoctorConversationMessageDto,
  DoctorRecordPatientDto,
  DoctorSummaryDto
} from './entities/doctorAppointmentRecord.ts';
export { HceHistoryAvailability } from './entities/hceHistory.ts';
export type {
  DoctorHceHistoryDto,
  HceAllergy,
  HceCondition,
  HceEncounter,
  HceHistory,
  HceMedication,
  HceSurgery
} from './entities/hceHistory.ts';
export type { AttachedStudy, AttachedStudyForPatientDto } from './entities/attachedStudy.ts';

export { AiUsageSource } from './entities/aiUsage.ts';
export type { AiUsage } from './entities/aiUsage.ts';

export { AiImageInterpretationStatus } from './entities/aiImageInterpretation.ts';
export type { AiImageInterpretation } from './entities/aiImageInterpretation.ts';

export { DiagnosisStatus } from './entities/diagnosis.ts';
export type {
  AppointmentDiagnosisDto,
  Diagnosis,
  DiagnosisDto,
  StudyFinding,
  StudyFindingDto
} from './entities/diagnosis.ts';

export type { Icd10Code } from './entities/icd10Code.ts';

export { ConcordanceRating } from './entities/concordanceEvaluation.ts';
export type {
  ConcordanceEvaluation,
  ConcordanceEvaluationDto,
  LowConcordanceNoticeDto
} from './entities/concordanceEvaluation.ts';

export { DoctorAiComparisonStatus } from './entities/doctorAiComparison.ts';
export type {
  DoctorAiComparison,
  DoctorAiComparisonContent,
  DoctorAiComparisonDto
} from './entities/doctorAiComparison.ts';

export type {
  AiImageInterpretationDto,
  AppointmentAiAnalysisDto,
  StudyAiAnalysisDto
} from './entities/aiAnalysis.ts';

export { ClientPlatform } from './entities/session.ts';
export type { LoginResponseDto, SessionTokensDto, SessionUserDto } from './entities/session.ts';

export { AppErrorCode } from './errors.ts';

export { IndicatorCaseOutcome, IndicatorKind, IndicatorPeriod } from './entities/indicators.ts';
export type {
  AiCostIndicatorDto,
  ConcordanceCaseDetailDto,
  ConcordanceIndicatorDto,
  IndicatorAverageDto,
  IndicatorCaseDto,
  IndicatorCasesDto,
  IndicatorFilterOptionDto,
  IndicatorRatioDto,
  IndicatorsDto,
  UrgencyCountDto
} from './entities/indicators.ts';
