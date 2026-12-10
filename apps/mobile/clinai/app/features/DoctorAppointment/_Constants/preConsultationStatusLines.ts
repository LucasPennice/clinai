import { DoctorPreConsultationStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { doctorAppointment } = getTranslations('doctorAppointment');

export const PRE_CONSULTATION_STATUS_LINES: Record<DoctorPreConsultationStatus, string> = {
  [DoctorPreConsultationStatus.NotStarted]: doctorAppointment.statusLine.notStarted,
  [DoctorPreConsultationStatus.InProgress]: doctorAppointment.statusLine.inProgress,
  [DoctorPreConsultationStatus.Incomplete]: doctorAppointment.statusLine.incomplete,
  [DoctorPreConsultationStatus.Completed]: doctorAppointment.statusLine.completedWithoutSummary,
  [DoctorPreConsultationStatus.CompletedWithoutSummary]:
    doctorAppointment.statusLine.completedWithoutSummary,
  [DoctorPreConsultationStatus.NoPreConsultation]: doctorAppointment.statusLine.noPreConsultation
};
