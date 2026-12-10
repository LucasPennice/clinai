import type { SummarySymptom } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';

const { doctorAppointment } = getTranslations('doctorAppointment');

export const formatSymptom = (symptom: SummarySymptom) =>
  replaceTranslation(doctorAppointment.summary.symptomDetail, [
    symptom.description,
    symptom.onset,
    symptom.intensity,
    symptom.evolution
  ]);
