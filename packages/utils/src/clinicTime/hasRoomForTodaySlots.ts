import { todaySlotStepMs } from './todaySlotStepMs.ts';

const MIN_TODAY_SLOT_STEP_MS = 3 * 60_000;

export const hasRoomForTodaySlots = (now: Date) => todaySlotStepMs(now) >= MIN_TODAY_SLOT_STEP_MS;
