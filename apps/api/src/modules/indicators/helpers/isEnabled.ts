import { PRE_CONSULTATION_ENABLED_WINDOW_HOURS } from '@clinai/config';
import type { IndicatorAppointmentRow } from '../types.ts';

const MS_PER_HOUR = 3_600_000;

export const isEnabled = (row: IndicatorAppointmentRow, at: Date) =>
  row.startsAt.getTime() - PRE_CONSULTATION_ENABLED_WINDOW_HOURS * MS_PER_HOUR <= at.getTime();
