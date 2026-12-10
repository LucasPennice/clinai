import type { PlainLanguageSummarySection } from '@clinai/domain';
import type { CorrectionDrafts } from '@mobile/features/PatientSummary/_Types/CorrectionDrafts';

export const toCorrectionRequests = (drafts: CorrectionDrafts) =>
  Object.entries(drafts)
    .map(([section, text]) => ({
      section: section as PlainLanguageSummarySection,
      text: text?.trim() ?? ''
    }))
    .filter((correction) => correction.text.length > 0);
