import { clinicDayRange } from './clinicDayRange.ts';
import { toClinicDate } from './toClinicDate.ts';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const LAST_TODAY_SLOT = 13;
const CLOSING_MARGIN_MS = 5 * MINUTE_MS;

export const todaySlotStepMs = (now: Date) => {
  const msLeftToday =
    clinicDayRange(toClinicDate(now)).to.getTime() - CLOSING_MARGIN_MS - now.getTime();

  return Math.min(HOUR_MS, msLeftToday / LAST_TODAY_SLOT);
};
