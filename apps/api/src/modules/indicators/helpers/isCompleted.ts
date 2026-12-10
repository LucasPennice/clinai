import { PreConsultationStatus } from '@clinai/domain';
import type { IndicatorAppointmentRow } from '../types.ts';

export const isCompleted = (row: IndicatorAppointmentRow) =>
  row.preConsultationStatus === PreConsultationStatus.Completed;
