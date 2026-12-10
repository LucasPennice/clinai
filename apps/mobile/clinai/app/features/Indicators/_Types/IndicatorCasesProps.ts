import type { IndicatorsQueryInput } from '@clinai/api';
import type { IndicatorKind } from '@clinai/domain';

export interface IndicatorCasesProps {
  indicator: IndicatorKind;

  query: IndicatorsQueryInput;

  onBack: () => void;
}
