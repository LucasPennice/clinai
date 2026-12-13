import { todaySlotStepMs } from './todaySlotStepMs.ts';
import type { AppointmentSchedule } from './types.ts';

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

const offsetMs = (now: Date, schedule: AppointmentSchedule) =>
  'todaySlot' in schedule
    ? schedule.todaySlot * todaySlotStepMs(now)
    : schedule.hoursFromNow * HOUR_MS;

export const scheduledStartsAt = (now: Date, schedule: AppointmentSchedule) =>
  new Date(Math.floor((now.getTime() + offsetMs(now, schedule)) / MINUTE_MS) * MINUTE_MS);
