import type { HceHistory } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import type { HistorySection } from '@mobile/features/DoctorAppointment/_Types/HistorySection';

const { doctorAppointment } = getTranslations('doctorAppointment');
const { history } = doctorAppointment;

export const buildHistorySections = (hce: HceHistory): HistorySection[] =>
  [
    {
      title: history.conditions,
      items: hce.conditions.map((condition) =>
        replaceTranslation(history.condition, [condition.description, condition.since])
      )
    },
    {
      title: history.medications,
      items: hce.medications.map((medication) =>
        replaceTranslation(history.medication, [
          medication.name,
          medication.dose,
          medication.frequency
        ])
      )
    },
    {
      title: history.allergies,
      items:
        hce.allergies.length === 0
          ? [history.noAllergies]
          : hce.allergies.map((allergy) =>
              replaceTranslation(history.allergy, [allergy.substance, allergy.reaction])
            )
    },
    {
      title: history.surgeries,
      items: hce.surgeries.map((surgery) =>
        replaceTranslation(history.surgery, [surgery.procedure, surgery.year])
      )
    }
  ].filter((section) => section.items.length > 0);
