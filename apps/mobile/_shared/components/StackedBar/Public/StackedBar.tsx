import { memo } from 'react';
import { StackedBarCanvas } from '@clinai/mobile-shared/components/StackedBar/_Element/StackedBarCanvas';
import type { StackedBarProps } from './types';

function StackedBarComponent(props: StackedBarProps) {
  return <StackedBarCanvas {...props} />;
}

export const StackedBar = memo(StackedBarComponent);
