import { IndicatorKind, type IndicatorsDto, UrgencySource } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { CARD_LABELS } from '@mobile/features/Indicators/_Constants/cardOrder';
import { formatDecimal } from './formatDecimal';

const { indicators } = getTranslations('indicators');

const USD_DIGITS = 4;
const PERCENT = 100;

const orEmpty = (value: number | null, format: (value: number) => string) =>
  value === null ? indicators.empty : format(value);

const percent = (value: number) => replaceTranslation(indicators.percent, [formatDecimal(value)]);
const minutes = (value: number) => replaceTranslation(indicators.minutes, [formatDecimal(value)]);
const usd = (value: number) =>
  replaceTranslation(indicators.usd, [formatDecimal(value, USD_DIGITS)]);

const urgencyCount = (data: IndicatorsDto, source: UrgencySource) =>
  data.urgencies.bySpecialtyAndSource
    .filter((urgency) => urgency.source === source)
    .reduce((sum, urgency) => sum + urgency.count, 0);

const valuesOf = (data: IndicatorsDto): Record<IndicatorKind, [string, string]> => {
  const { concordance } = data;

  return {
    [IndicatorKind.Completion]: [
      orEmpty(data.completion.percentage, percent),
      replaceTranslation(indicators.ratioDetail, [data.completion.count, data.completion.total])
    ],
    [IndicatorKind.TimeToComplete]: [
      orEmpty(data.timeToComplete.averageMinutes, minutes),
      replaceTranslation(indicators.averageDetail, [data.timeToComplete.count])
    ],
    [IndicatorKind.ConsultationDuration]: [
      orEmpty(data.consultationDuration.withPreConsultation.averageMinutes, minutes),
      replaceTranslation(indicators.durationDetail, [
        orEmpty(data.consultationDuration.withoutPreConsultation.averageMinutes, minutes)
      ])
    ],
    [IndicatorKind.Concordance]: [
      concordance.total === 0
        ? indicators.empty
        : percent(Math.round((concordance.matches / concordance.total) * PERCENT)),
      replaceTranslation(indicators.concordanceDetail, [concordance.matches, concordance.total])
    ],
    [IndicatorKind.SummaryUsage]: [
      orEmpty(data.summaryUsage.percentage, percent),
      replaceTranslation(indicators.summaryUsageDetail, [
        data.summaryUsage.count,
        data.summaryUsage.total
      ])
    ],
    [IndicatorKind.Urgencies]: [
      String(data.urgencies.total),
      replaceTranslation(indicators.urgenciesDetail, [
        urgencyCount(data, UrgencySource.Tree),
        urgencyCount(data, UrgencySource.Ai)
      ])
    ],
    [IndicatorKind.AiCost]: [
      orEmpty(data.aiCost.perCompletedUsd, usd),
      replaceTranslation(indicators.aiCostDetail, [formatDecimal(data.aiCost.totalUsd, USD_DIGITS)])
    ],
    [IndicatorKind.ConsentRejection]: [
      orEmpty(data.consentRejection.percentage, percent),
      replaceTranslation(indicators.consentRejectionDetail, [
        data.consentRejection.count,
        data.consentRejection.total
      ])
    ]
  };
};

export const toIndicatorCards = (data: IndicatorsDto) => {
  const values = valuesOf(data);

  return Object.values(IndicatorKind).map((kind) => ({
    kind,
    label: CARD_LABELS[kind],
    value: values[kind][0],
    detail: values[kind][1]
  }));
};
