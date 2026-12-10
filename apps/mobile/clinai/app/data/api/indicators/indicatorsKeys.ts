import type { IndicatorsQueryInput } from '@clinai/api';
import type { IndicatorKind } from '@clinai/domain';

export const indicatorsKeys = {
  all: ['indicators'] as const,
  summary: (query: IndicatorsQueryInput) => [...indicatorsKeys.all, 'summary', query] as const,
  cases: (indicator: IndicatorKind, query: IndicatorsQueryInput) =>
    [...indicatorsKeys.all, 'cases', indicator, query] as const
};
