import type { StackedBarSegment } from '@clinai/mobile-shared/components/StackedBar/Public/types';

export const toSegmentRects = (segments: StackedBarSegment[], width: number) =>
  segments.reduce<{ x: number; width: number; color: string }[]>((rects, segment) => {
    const previous = rects.at(-1);
    const x = previous ? previous.x + previous.width : 0;

    return [...rects, { x, width: Math.max(0, segment.fraction) * width, color: segment.color }];
  }, []);
