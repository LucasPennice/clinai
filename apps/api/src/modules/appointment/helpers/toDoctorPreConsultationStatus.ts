import {
  DoctorPreConsultationStatus,
  PreConsultationStatus,
  PreConsultationSummaryStatus
} from '@clinai/domain';
import type { PreConsultationProgress } from '../types.ts';

const completedStatus = (summaryStatus: PreConsultationProgress['summaryStatus']) =>
  summaryStatus === null || summaryStatus === PreConsultationSummaryStatus.NotGenerated
    ? DoctorPreConsultationStatus.CompletedWithoutSummary
    : DoctorPreConsultationStatus.Completed;

export const toDoctorPreConsultationStatus = (
  row: PreConsultationProgress,
  at: Date
): DoctorPreConsultationStatus => {
  switch (row.preConsultationStatus) {
    case PreConsultationStatus.NotStarted:
      return DoctorPreConsultationStatus.NotStarted;
    case PreConsultationStatus.InProgress:
      return at >= row.startsAt
        ? DoctorPreConsultationStatus.Incomplete
        : DoctorPreConsultationStatus.InProgress;
    case PreConsultationStatus.Completed:
      return completedStatus(row.summaryStatus);
    default:
      return DoctorPreConsultationStatus.NoPreConsultation;
  }
};
