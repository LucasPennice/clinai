import type { IndicatorAppointmentRow } from '../types.ts';

export const attentionMs = (row: IndicatorAppointmentRow) =>
  row.attentionStartedAt && row.attentionEndedAt
    ? row.attentionEndedAt.getTime() - row.attentionStartedAt.getTime()
    : null;
