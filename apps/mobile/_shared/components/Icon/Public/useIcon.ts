import { useUnistyles } from 'react-native-unistyles';
import { ICON_SHAPES } from '@clinai/mobile-shared/components/Icon/_Constants/iconShapes';
import type { IconProps } from './types';

export function useIcon(props: IconProps) {
  const { name, color, size } = props;
  const { theme } = useUnistyles();

  return {
    ...ICON_SHAPES[name],
    stroke: theme.colors[color],
    dimension: size ?? theme.sizes.icon
  };
}
