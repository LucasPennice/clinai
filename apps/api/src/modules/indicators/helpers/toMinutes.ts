import { roundTo } from './roundTo.ts';

const MS_PER_MINUTE = 60_000;

export const toMinutes = (durationMs: number) => roundTo(durationMs / MS_PER_MINUTE, 1);
