import { UrgencySource } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { doctorAgenda } = getTranslations('doctorAgenda');

export const URGENCY_SOURCE_LABELS: Record<UrgencySource, string> = {
  [UrgencySource.Tree]: doctorAgenda.urgencySource.tree,
  [UrgencySource.Ai]: doctorAgenda.urgencySource.ai
};
