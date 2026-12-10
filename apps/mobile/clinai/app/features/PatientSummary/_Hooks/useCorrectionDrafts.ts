import { useState } from 'react';
import type { PlainLanguageSummarySection } from '@clinai/domain';
import type { CorrectionDrafts } from '@mobile/features/PatientSummary/_Types/CorrectionDrafts';
import { toCorrectionRequests } from '@mobile/features/PatientSummary/_Utils/toCorrectionRequests';

export function useCorrectionDrafts() {
  const [drafts, setDrafts] = useState<CorrectionDrafts>({});

  const open = (section: PlainLanguageSummarySection) =>
    setDrafts((current) => ({ ...current, [section]: current[section] ?? '' }));

  const change = (section: PlainLanguageSummarySection, text: string) =>
    setDrafts((current) => ({ ...current, [section]: text }));

  const cancel = (section: PlainLanguageSummarySection) =>
    setDrafts((current) =>
      Object.fromEntries(Object.entries(current).filter(([key]) => key !== section))
    );

  const clear = () => setDrafts({});

  const corrections = toCorrectionRequests(drafts);

  return { drafts, corrections, open, change, cancel, clear };
}
