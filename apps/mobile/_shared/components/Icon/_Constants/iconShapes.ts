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
  },
  [IconName.ChevronLeft]: {
    paths: ['M15 18l-6-6 6-6'],
    circles: []
  },
  [IconName.Sparkles]: {
    paths: [
      'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z',
      'M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z'
    ],
    circles: []
  },
  [IconName.Lock]: {
    paths: [
      'M6 11h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2z',
      'M8 11V7a4 4 0 0 1 8 0v4'
    ],
    circles: []
  },
  [IconName.CalendarCheck]: {
    paths: [
      'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
      'M16 3v4M8 3v4M3 11h18',
      'M9 16l2 2 4-4'
    ],
    circles: []
  },
  [IconName.Alert]: {
    paths: [
      'M12 9v4M12 17h.01',
      'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z'
    ],
    circles: []
  },
  [IconName.Paperclip]: {
    paths: ['M21 12l-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8'],
    circles: []
  },
  [IconName.Send]: {
    paths: ['M22 2L11 13', 'M22 2l-7 20-4-9-9-4z'],
    circles: []
  }
};
