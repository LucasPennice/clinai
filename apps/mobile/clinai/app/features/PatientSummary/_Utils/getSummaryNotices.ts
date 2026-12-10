import { type PatientSummaryDto, PreConsultationSummaryStatus } from '@clinai/domain';
import { SummaryNoticeKind } from '@mobile/features/PatientSummary/_Constants/SummaryNoticeKind';

const STATUS_NOTICES: Partial<Record<PreConsultationSummaryStatus, SummaryNoticeKind>> = {
  [PreConsultationSummaryStatus.Generating]: SummaryNoticeKind.Preparing,
  [PreConsultationSummaryStatus.Updating]: SummaryNoticeKind.Updating,
  [PreConsultationSummaryStatus.NotGenerated]: SummaryNoticeKind.NotGenerated
};

export const getSummaryNotices = (summary: PatientSummaryDto): SummaryNoticeKind[] => {
  const statusNotice = STATUS_NOTICES[summary.status];
  const hasKeptCorrection =
    summary.status === PreConsultationSummaryStatus.Ready &&
    summary.corrections.some((correction) => !correction.isIncorporated);

  return [
    ...(statusNotice ? [statusNotice] : []),
    ...(hasKeptCorrection ? [SummaryNoticeKind.CorrectionKept] : []),
    ...(summary.confirmedAt ? [SummaryNoticeKind.Confirmed] : []),
    ...(summary.isClosed && !summary.confirmedAt ? [SummaryNoticeKind.Closed] : [])
  ];
};
