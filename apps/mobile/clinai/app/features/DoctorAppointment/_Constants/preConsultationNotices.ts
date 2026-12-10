import { DoctorPreConsultationStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { doctorAppointment } = getTranslations('doctorAppointment');

export const PRE_CONSULTATION_NOTICES: Record<DoctorPreConsultationStatus, string | null> = {
  [DoctorPreConsultationStatus.NotStarted]: doctorAppointment.notices.notStarted,
  [DoctorPreConsultationStatus.InProgress]: doctorAppointment.notices.inProgress,
  [DoctorPreConsultationStatus.Incomplete]: doctorAppointment.notices.incomplete,
  [DoctorPreConsultationStatus.Completed]: null,
  [DoctorPreConsultationStatus.CompletedWithoutSummary]: null,
  [DoctorPreConsultationStatus.NoPreConsultation]: doctorAppointment.notices.rejected
};
