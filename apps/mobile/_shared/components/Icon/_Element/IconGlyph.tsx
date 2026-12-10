import { memo } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { useIcon } from '@clinai/mobile-shared/components/Icon/Public/useIcon';
import type { IconProps } from '@clinai/mobile-shared/components/Icon/Public/types';

function IconGlyphComponent(props: IconProps) {
  const { paths, circles, stroke, dimension } = useIcon(props);

  return (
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
  );
}

export const IconGlyph = memo(IconGlyphComponent);
