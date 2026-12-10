import { memo } from 'react';
import { Canvas, Group, Rect, rect, rrect } from '@shopify/react-native-skia';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import type { StackedBarProps } from '@clinai/mobile-shared/components/StackedBar/Public/types';
import { useCanvasWidth } from '@clinai/mobile-shared/components/StackedBar/_Hooks/useCanvasWidth';
import { toSegmentRects } from '@clinai/mobile-shared/components/StackedBar/_Utils/toSegmentRects';

function StackedBarCanvasComponent(props: StackedBarProps) {
  const { segments, trackColor, height, radius, testID } = props;
  const { width, measure } = useCanvasWidth();

  return (
    <View testID={testID} onLayout={measure} style={[styles.frame, { height }]}>
      <Canvas style={{ width, height }}>
        <Group clip={rrect(rect(0, 0, width, height), radius, radius)}>
          <Rect x={0} y={0} width={width} height={height} color={trackColor} />
          {toSegmentRects(segments, width).map((segment, index) => (
            <Rect
              key={index}
              x={segment.x}
              y={0}
              width={segment.width}
              height={height}
              color={segment.color}
            />
          ))}
        </Group>
      </Canvas>
    </View>
  );
}

export const StackedBarCanvas = memo(StackedBarCanvasComponent);

const styles = StyleSheet.create({
  frame: {
    width: '100%'
  }
});
