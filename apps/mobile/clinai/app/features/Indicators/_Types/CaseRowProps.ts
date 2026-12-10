import type { IndicatorCaseDto, IndicatorKind } from '@clinai/domain';

export interface CaseRowProps {
  indicator: IndicatorKind;

  item: IndicatorCaseDto;

  showPatient: boolean;

  showValue: boolean;
}
