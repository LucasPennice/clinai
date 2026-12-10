import { MAX_SCALE_VALUE, MIN_SCALE_VALUE } from '@clinai/api';

export const SCALE_VALUES = Array.from(
  { length: MAX_SCALE_VALUE - MIN_SCALE_VALUE + 1 },
  (_, index) => MIN_SCALE_VALUE + index
);
