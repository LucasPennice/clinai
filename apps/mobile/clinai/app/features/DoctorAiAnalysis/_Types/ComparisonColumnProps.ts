import type { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import type { MobileThemeColors } from '@clinai/mobile-shared/theme/types';

export interface ComparisonColumnProps {
  title: string;

  icon: IconName;

  iconColor: keyof MobileThemeColors;

  items: string[];
}
