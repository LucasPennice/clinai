import type { IndicatorAppointmentRow } from '../types.ts';

export const openedBeforeSeal = (row: IndicatorAppointmentRow) =>
  row.sealedAt !== null &&
  row.recordFirstOpenedAt !== null &&
  row.recordFirstOpenedAt.getTime() < row.sealedAt.getTime();
