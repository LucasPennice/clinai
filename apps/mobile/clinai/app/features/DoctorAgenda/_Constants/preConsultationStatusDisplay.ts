import { DoctorPreConsultationStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { StatusTone } from './StatusTone';

const { doctorAgenda } = getTranslations('doctorAgenda');

export const PRE_CONSULTATION_STATUS_DISPLAY: Record<
  DoctorPreConsultationStatus,
  { label: string; tone: StatusTone }
> = {
  [DoctorPreConsultationStatus.NotStarted]: {
    label: doctorAgenda.status.notStarted,
    tone: StatusTone.Neutral
  },
  [DoctorPreConsultationStatus.InProgress]: {
    label: doctorAgenda.status.inProgress,
    tone: StatusTone.Active
  },
  [DoctorPreConsultationStatus.Incomplete]: {
    label: doctorAgenda.status.incomplete,
    tone: StatusTone.Pending
  },
  [DoctorPreConsultationStatus.Completed]: {
    label: doctorAgenda.status.completed,
    tone: StatusTone.Completed
  },
  [DoctorPreConsultationStatus.CompletedWithoutSummary]: {
    label: doctorAgenda.status.completedWithoutSummary,
    tone: StatusTone.Completed
  },
  [DoctorPreConsultationStatus.NoPreConsultation]: {
    label: doctorAgenda.status.noPreConsultation,
    tone: StatusTone.Neutral
  }
};
