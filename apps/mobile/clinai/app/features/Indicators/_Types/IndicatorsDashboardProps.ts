import type { IndicatorKind, IndicatorsDto } from '@clinai/domain';

export interface IndicatorsDashboardProps {
  indicators: IndicatorsDto;

  onOpen: (kind: IndicatorKind) => void;
}
