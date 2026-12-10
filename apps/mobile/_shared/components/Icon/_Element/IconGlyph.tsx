import { memo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { StyleSheet } from 'react-native-unistyles';
import { useIcon } from '@clinai/mobile-shared/components/Icon/Public/useIcon';
import type { IconProps } from '@clinai/mobile-shared/components/Icon/Public/types';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';

function IconGlyphComponent(props: IconProps) {
  const { paths, circles, stroke, dimension } = useIcon(props);

  return (
    <Box style={styles.glyph}>
      <Svg
        width={dimension}
        height={dimension}
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {paths.map((path) => (
          <Path key={path} d={path} />
        ))}
        {circles.map((circle) => (
          <Circle key={`${circle.cx}-${circle.cy}`} cx={circle.cx} cy={circle.cy} r={circle.r} />
        ))}
      </Svg>
    </Box>
  );
}

export const IconGlyph = memo(IconGlyphComponent);

const styles = StyleSheet.create({
  glyph: {
    flexShrink: 0
  }
});
