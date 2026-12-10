import { PlainLanguageSummarySection } from '@clinai/domain';
import { SummaryRowKey } from './SummaryRowKey';

export const CORRECTION_ROWS: Record<PlainLanguageSummarySection, SummaryRowKey> = {
  [PlainLanguageSummarySection.ReasonForVisit]: SummaryRowKey.ReasonForVisit,
  [PlainLanguageSummarySection.Since]: SummaryRowKey.Symptoms,
  [PlainLanguageSummarySection.OtherSymptoms]: SummaryRowKey.Symptoms,
  [PlainLanguageSummarySection.Medication]: SummaryRowKey.CurrentMedication,
  [PlainLanguageSummarySection.Allergies]: SummaryRowKey.Allergies
};
