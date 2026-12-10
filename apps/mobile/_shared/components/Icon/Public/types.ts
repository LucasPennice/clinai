import type { MobileThemeColors } from '@clinai/mobile-shared/theme/types';
import type { IconName } from './IconName';

export interface IconProps {
  name: IconName;
  color: keyof MobileThemeColors;
  size?: number;
}
