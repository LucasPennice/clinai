import type { DoctorAppointmentRecordDto } from '@clinai/domain';
import { CONVERSATIONLESS_STATUSES } from '@mobile/features/DoctorAppointment/_Constants/conversationlessStatuses';

export const hasConversation = (record: DoctorAppointmentRecordDto) =>
  !CONVERSATIONLESS_STATUSES.includes(record.preConsultationStatus);
