import type { HceHistory } from '@backend/infra/hce.ts';

const listOrNone = (items: string[]) => (items.length > 0 ? items.join('; ') : 'ninguno');

export const describeHceHistory = (history: HceHistory | null) => {
  if (!history) return 'No disponible: no se pudo consultar la HCE.';

  return [
    `Diagnósticos: ${listOrNone(history.conditions.map((condition) => `${condition.description} (${condition.code}) desde ${condition.since}`))}`,
    `Medicación registrada: ${listOrNone(history.medications.map((medication) => `${medication.name} ${medication.dose} ${medication.frequency}`))}`,
    `Alergias registradas: ${listOrNone(history.allergies.map((allergy) => `${allergy.substance} (${allergy.reaction})`))}`,
    `Cirugías: ${listOrNone(history.surgeries.map((surgery) => `${surgery.procedure} (${surgery.year})`))}`,
    `Consultas previas: ${listOrNone(history.encounters.map((encounter) => `${encounter.date}, ${encounter.specialty}: ${encounter.reason}`))}`
  ].join('\n');
};
