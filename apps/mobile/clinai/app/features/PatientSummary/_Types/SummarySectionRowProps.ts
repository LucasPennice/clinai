import type { PlainLanguageSummarySection } from '@clinai/domain';

export interface SummarySectionRowProps {
  section: PlainLanguageSummarySection;
  label: string;
  text: string;
  draft: string | undefined;
  canCorrect: boolean;
  isEditable: boolean;
  onCorrect: (section: PlainLanguageSummarySection) => void;
  onChangeDraft: (section: PlainLanguageSummarySection, text: string) => void;
  onCancel: (section: PlainLanguageSummarySection) => void;
}
