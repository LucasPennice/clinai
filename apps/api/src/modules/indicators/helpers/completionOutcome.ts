import {
  IndicatorCaseOutcome,
  PreConsultationStatus,
  PreConsultationSummaryStatus
} from '@clinai/domain';
import type { IndicatorAppointmentRow } from '../types.ts';

export const completionOutcome = (row: IndicatorAppointmentRow) => {
  switch (row.preConsultationStatus) {
    case PreConsultationStatus.Completed:
      return row.summaryStatus === null ||
        row.summaryStatus === PreConsultationSummaryStatus.NotGenerated
        ? IndicatorCaseOutcome.CompletedWithoutSummary
        : IndicatorCaseOutcome.Completed;
    case PreConsultationStatus.InProgress:
      return IndicatorCaseOutcome.InProgress;
    case PreConsultationStatus.Rejected:
      return IndicatorCaseOutcome.Rejected;
    default:
      return IndicatorCaseOutcome.NotStarted;
  }
};
