import type { Appointment, AppointmentStatus } from './appointment.ts';
import type { AnamnesisMessage } from './anamnesisMessage.ts';
import type { AttachedStudyForPatientDto } from './attachedStudy.ts';
import type { DoctorPreConsultationStatus } from './doctorAgenda.ts';
import type { Sex } from './patient.ts';
import type { UrgencySource } from './preConsultation.ts';
import type {
  DoctorSummaryContent,
  PreConsultationSummary,
  PreConsultationSummaryVersion,
  SummaryCorrectionDto
} from './preConsultationSummary.ts';

export interface DoctorRecordPatientDto {
  fullName: string;

  age: number;

  sex: Sex;
}

export interface DoctorSummaryDto {
  versionNumber: PreConsultationSummaryVersion['number'];

  content: DoctorSummaryContent;

  includesHceHistory: boolean;
}

export type AttachedStudyForDoctorDto = AttachedStudyForPatientDto;

export interface DoctorAppointmentRecordDto {
  appointmentId: Appointment['id'];

  startsAt: Appointment['startsAt'];

  appointmentStatus: AppointmentStatus;

  patient: DoctorRecordPatientDto;

  preConsultationStatus: DoctorPreConsultationStatus;

  isUrgent: boolean;

  urgencySource: UrgencySource | null;

  consentedAt: string | null;

  confirmedAt: string | null;

  secondsFromConsentToConfirmation: number | null;

  summaryStatus: PreConsultationSummary['status'] | null;

  summary: DoctorSummaryDto | null;

  corrections: SummaryCorrectionDto[];

  attachedStudies: AttachedStudyForDoctorDto[];

  firstOpenedAt: string;
}

export interface DoctorConversationMessageDto {
  id: AnamnesisMessage['id'];

  order: AnamnesisMessage['order'];

  sender: AnamnesisMessage['sender'];

  kind: AnamnesisMessage['kind'];

  text: AnamnesisMessage['text'];

  isAiGenerated: boolean;

  alarmSource: UrgencySource | null;

  sentAt: AnamnesisMessage['createdAt'];
}

export interface DoctorConversationDto {
  appointmentId: Appointment['id'];

  preConsultationStatus: DoctorPreConsultationStatus;

  messages: DoctorConversationMessageDto[];
}
