import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import type { IconShape } from '@clinai/mobile-shared/components/Icon/_Types/IconShape';

export const ICON_SHAPES: Record<IconName, IconShape> = {
  [IconName.Stethoscope]: {
    paths: ['M6 3v6a6 6 0 0 0 12 0V3', 'M12 15v2a4 4 0 0 0 8 0v-3'],
    circles: [{ cx: 20, cy: 12, r: 2 }]
  },
  [IconName.Image]: {
    paths: [
      'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
      'M21 15l-5-5L5 21'
    ],
    circles: [{ cx: 9, cy: 9, r: 2 }]
  }
};
