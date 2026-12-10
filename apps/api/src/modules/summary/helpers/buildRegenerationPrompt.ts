import type { DoctorSummaryContent, PlainLanguageSummaryContent } from '@clinai/domain';
import type { SummaryCorrectionRow } from '../types.ts';

export const buildRegenerationPrompt = (props: {
  doctorContent: DoctorSummaryContent;
  plainLanguageContent: PlainLanguageSummaryContent;
  corrections: SummaryCorrectionRow[];
}) => {
  const doctorVersion = {
    reasonForVisit: props.doctorContent.reasonForVisit,
    symptoms: props.doctorContent.symptoms,
    currentMedication: props.doctorContent.currentMedication,
    allergies: props.doctorContent.allergies,
    medicalHistory: props.doctorContent.medicalHistory,
    hceDiscrepancies: props.doctorContent.hceDiscrepancies
  };

  return [
    'Resumen anterior:',
    JSON.stringify({ doctorVersion, plainLanguageVersion: props.plainLanguageContent }, null, 2),
    '',
    'Correcciones del paciente (sección de plainLanguageVersion: texto literal):',
    ...props.corrections.map((correction) => `- ${correction.section}: ${correction.text}`),
    '',
    'Devolvé las dos versiones actualizadas.'
  ].join('\n');
};
