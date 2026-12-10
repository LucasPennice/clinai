import { getTranslations } from '@clinai/i18n';
import { PatientSummaryTestId } from './patientSummaryTestIds';
import { SummaryNoticeKind } from './SummaryNoticeKind';

const { summary } = getTranslations('summary');

export const SUMMARY_NOTICE_DISPLAY: Record<
  SummaryNoticeKind,
  { message: string; testID: PatientSummaryTestId }
> = {
  [SummaryNoticeKind.Preparing]: {
    message: summary.preparing,
    testID: PatientSummaryTestId.Preparing
  },
  [SummaryNoticeKind.Updating]: {
    message: summary.updating,
    testID: PatientSummaryTestId.Updating
  },
  [SummaryNoticeKind.CorrectionKept]: {
    message: summary.correctionKept,
    testID: PatientSummaryTestId.CorrectionKept
  },
  [SummaryNoticeKind.NotGenerated]: {
    message: summary.notGenerated,
    testID: PatientSummaryTestId.NotGenerated
  },
  [SummaryNoticeKind.Confirmed]: {
    message: summary.confirmed,
    testID: PatientSummaryTestId.Confirmed
  },
  [SummaryNoticeKind.Closed]: { message: summary.closed, testID: PatientSummaryTestId.Closed }
};
