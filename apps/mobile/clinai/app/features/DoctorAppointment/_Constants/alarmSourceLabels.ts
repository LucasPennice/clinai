import { UrgencySource } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { doctorAppointment } = getTranslations('doctorAppointment');

export const ALARM_SOURCE_LABELS: Record<UrgencySource, string> = {
  [UrgencySource.Tree]: doctorAppointment.summary.alarmSource.tree,
  [UrgencySource.Ai]: doctorAppointment.summary.alarmSource.ai
};
