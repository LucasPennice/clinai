import type { DoctorAppointmentRecordDto } from '@clinai/domain';

export interface SummaryCardProps {
  record: DoctorAppointmentRecordDto;

  onViewConversation: () => void;
}
