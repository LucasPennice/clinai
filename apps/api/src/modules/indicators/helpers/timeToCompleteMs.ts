import type { IndicatorAppointmentRow } from '../types.ts';
import { isCompleted } from './isCompleted.ts';

export const timeToCompleteMs = (row: IndicatorAppointmentRow) => {
  const finishedAt = row.summaryConfirmedAt ?? row.completedAt;

  return isCompleted(row) && row.aiConsentAccepted && row.aiConsentDecidedAt && finishedAt
    ? finishedAt.getTime() - row.aiConsentDecidedAt.getTime()
    : null;
};
