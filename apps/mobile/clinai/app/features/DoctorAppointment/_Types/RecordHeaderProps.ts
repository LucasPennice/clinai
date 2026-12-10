import type { DoctorAppointmentRecordDto } from '@clinai/domain';

export interface RecordHeaderProps {
  record: DoctorAppointmentRecordDto;

  today: string;

  onRegisterDiagnosis: () => void;
}
