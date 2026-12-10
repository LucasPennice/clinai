import { toMinutes } from './toMinutes.ts';

export const toAverageMinutes = (durationsMs: number[]) => ({
  averageMinutes:
    durationsMs.length === 0
      ? null
      : toMinutes(durationsMs.reduce((sum, duration) => sum + duration, 0) / durationsMs.length),
  count: durationsMs.length
});
