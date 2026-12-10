import { getTranslations } from '@clinai/i18n';
import { SummaryRowKey } from './SummaryRowKey';

const { doctorAppointment } = getTranslations('doctorAppointment');

export const SUMMARY_ROW_LABELS: Record<SummaryRowKey, string> = {
  [SummaryRowKey.ReasonForVisit]: doctorAppointment.summary.reasonForVisit,
  [SummaryRowKey.Symptoms]: doctorAppointment.summary.symptoms,
  [SummaryRowKey.CurrentMedication]: doctorAppointment.summary.currentMedication,
  [SummaryRowKey.Allergies]: doctorAppointment.summary.allergies,
  [SummaryRowKey.MedicalHistory]: doctorAppointment.summary.medicalHistory
};
