import { roundTo } from './roundTo.ts';

const PERCENT = 100;

export const toRatio = (count: number, total: number) => ({
  count,
  total,
  percentage: total === 0 ? null : roundTo((count / total) * PERCENT, 1)
});
