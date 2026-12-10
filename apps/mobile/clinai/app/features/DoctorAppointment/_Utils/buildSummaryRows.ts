import type { DoctorSummaryContent, SummaryCorrectionDto } from '@clinai/domain';
import { CORRECTION_ROWS } from '@mobile/features/DoctorAppointment/_Constants/correctionRows';
import { SummaryRowKey } from '@mobile/features/DoctorAppointment/_Constants/SummaryRowKey';
import { SUMMARY_ROW_LABELS } from '@mobile/features/DoctorAppointment/_Constants/summaryRowLabels';
import type { SummaryRow } from '@mobile/features/DoctorAppointment/_Types/SummaryRow';
import { formatSymptom } from './formatSymptom';

export const buildSummaryRows = (
  content: DoctorSummaryContent,
  incorporatedCorrections: SummaryCorrectionDto[]
): SummaryRow[] => {
  const valuesByRow: Record<SummaryRowKey, string[]> = {
    [SummaryRowKey.ReasonForVisit]: [content.reasonForVisit],
    [SummaryRowKey.Symptoms]: content.symptoms.map(formatSymptom),
    [SummaryRowKey.CurrentMedication]: [content.currentMedication],
    [SummaryRowKey.Allergies]: [content.allergies],
    [SummaryRowKey.MedicalHistory]: [content.medicalHistory]
  };

  return Object.values(SummaryRowKey).map((key) => ({
    key,
    label: SUMMARY_ROW_LABELS[key],
    values: valuesByRow[key].filter((value) => value.trim().length > 0),
    corrections: incorporatedCorrections
      .filter((correction) => CORRECTION_ROWS[correction.section] === key)
      .map((correction) => correction.text)
  }));
};
