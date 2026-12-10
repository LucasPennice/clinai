import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';

export function useCanvasWidth() {
  const [width, setWidth] = useState(0);

  const measure = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width);

  return { width, measure };
}
