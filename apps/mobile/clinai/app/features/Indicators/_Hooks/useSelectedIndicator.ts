import { useState } from 'react';
import type { IndicatorKind } from '@clinai/domain';

export function useSelectedIndicator() {
  const [selected, setSelected] = useState<IndicatorKind | null>(null);

  return { selected, open: setSelected, close: () => setSelected(null) };
}
