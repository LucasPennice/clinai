import { IndicatorPeriod } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { indicators } = getTranslations('indicators');

export const PERIOD_OPTIONS = [
  { period: IndicatorPeriod.ThisMonth, label: indicators.periods.thisMonth },
  { period: IndicatorPeriod.PreviousMonth, label: indicators.periods.previousMonth },
  { period: IndicatorPeriod.LastThreeMonths, label: indicators.periods.lastThreeMonths },
  { period: IndicatorPeriod.Range, label: indicators.periods.range }
];
