import type { IndicatorsDto } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';

const { indicators } = getTranslations('indicators');

export const formatPeriod = (period: IndicatorsDto['period']) =>
  replaceTranslation(indicators.periodRange, [
    formatIsoDate(period.from),
    formatIsoDate(period.to)
  ]);
