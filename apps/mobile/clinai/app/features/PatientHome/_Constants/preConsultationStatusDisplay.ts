import { getTranslations } from '@clinai/i18n';
import { PreConsultationStatus } from '@clinai/domain';
import { StatusTone } from './StatusTone';

const { patientHome } = getTranslations('patientHome');

export const PRE_CONSULTATION_STATUS_DISPLAY: Record<
  PreConsultationStatus,
  { label: string; tone: StatusTone }
> = {
  [PreConsultationStatus.NotStarted]: {
    label: patientHome.status.notStarted,
    tone: StatusTone.Pending
  },
  [PreConsultationStatus.InProgress]: {
    label: patientHome.status.inProgress,
    tone: StatusTone.Active
  },
  [PreConsultationStatus.Completed]: {
    label: patientHome.status.completed,
    tone: StatusTone.Done
  },
  [PreConsultationStatus.Rejected]: {
    label: patientHome.status.rejected,
    tone: StatusTone.Neutral
  }
};
