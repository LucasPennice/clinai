import { IndicatorCaseOutcome, UrgencySource } from '@clinai/domain';
import type { IndicatorAppointmentRow } from '../types.ts';

export const urgencyOutcome = (row: IndicatorAppointmentRow) =>
  row.urgencySource === UrgencySource.Ai
    ? IndicatorCaseOutcome.UrgentByAi
    : IndicatorCaseOutcome.UrgentByTree;
