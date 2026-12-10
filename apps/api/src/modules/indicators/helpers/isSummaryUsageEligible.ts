import type { IndicatorAppointmentRow } from '../types.ts';
import { isCompleted } from './isCompleted.ts';

export const isSummaryUsageEligible = (row: IndicatorAppointmentRow) =>
  isCompleted(row) && row.sealedAt !== null;
