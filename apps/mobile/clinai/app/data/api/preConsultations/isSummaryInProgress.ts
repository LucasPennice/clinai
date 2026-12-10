import { type PatientSummaryDto, PreConsultationSummaryStatus } from '@clinai/domain';

export const isSummaryInProgress = (summary: PatientSummaryDto | undefined) =>
  summary?.status === PreConsultationSummaryStatus.Generating ||
  summary?.status === PreConsultationSummaryStatus.Updating;
