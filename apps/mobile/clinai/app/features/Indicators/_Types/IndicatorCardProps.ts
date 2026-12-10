import type { IndicatorKind } from '@clinai/domain';

export interface IndicatorCardProps {
  kind: IndicatorKind;

  label: string;

  value: string;

  detail: string;

  onOpen: (kind: IndicatorKind) => void;
}
