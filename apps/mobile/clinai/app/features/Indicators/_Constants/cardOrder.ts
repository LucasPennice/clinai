import { IndicatorKind } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { indicators } = getTranslations('indicators');

export const CARD_LABELS: Record<IndicatorKind, string> = {
  [IndicatorKind.Completion]: indicators.cards.completion,
  [IndicatorKind.TimeToComplete]: indicators.cards.timeToComplete,
  [IndicatorKind.ConsultationDuration]: indicators.cards.consultationDuration,
  [IndicatorKind.Concordance]: indicators.cards.concordance,
  [IndicatorKind.SummaryUsage]: indicators.cards.summaryUsage,
  [IndicatorKind.Urgencies]: indicators.cards.urgencies,
  [IndicatorKind.AiCost]: indicators.cards.aiCost,
  [IndicatorKind.ConsentRejection]: indicators.cards.consentRejection
};
