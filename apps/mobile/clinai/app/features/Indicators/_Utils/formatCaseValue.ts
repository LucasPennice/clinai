import { IndicatorKind } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatDecimal } from './formatDecimal';

const { indicators } = getTranslations('indicators');

const USD_DIGITS = 4;

export const formatCaseValue = (kind: IndicatorKind, value: number | null) => {
  if (value === null) return indicators.empty;

  return kind === IndicatorKind.AiCost
    ? replaceTranslation(indicators.usd, [formatDecimal(value, USD_DIGITS)])
    : replaceTranslation(indicators.minutes, [formatDecimal(value)]);
};
