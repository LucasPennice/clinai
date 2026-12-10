import type { SummaryRowKey } from '@mobile/features/DoctorAppointment/_Constants/SummaryRowKey';

export interface SummaryRow {
  key: SummaryRowKey;

  label: string;

  values: string[];

  corrections: string[];
}
