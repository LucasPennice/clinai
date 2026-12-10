import { PlainLanguageSummarySection } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { summary } = getTranslations('summary');

export const SUMMARY_SECTIONS: { section: PlainLanguageSummarySection; label: string }[] = [
  { section: PlainLanguageSummarySection.ReasonForVisit, label: summary.sections.reasonForVisit },
  { section: PlainLanguageSummarySection.Since, label: summary.sections.since },
  { section: PlainLanguageSummarySection.OtherSymptoms, label: summary.sections.otherSymptoms },
  { section: PlainLanguageSummarySection.Medication, label: summary.sections.medication },
  { section: PlainLanguageSummarySection.Allergies, label: summary.sections.allergies }
];
