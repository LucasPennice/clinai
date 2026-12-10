import { z } from 'zod';

export const COMPARISON_ATTEMPT_TIMEOUT_MS = 60_000;

export const COMPARISON_MAX_TOKENS = 2_048;

const MAX_COMPARISON_TEXT_LENGTH = 500;

const MAX_COMPARISON_ITEMS = 8;

const comparisonItems = z
  .array(z.string().trim().min(1).max(MAX_COMPARISON_TEXT_LENGTH))
  .max(MAX_COMPARISON_ITEMS);

export const comparisonOutputSchema = z.object({
  matches: comparisonItems,
  differences: comparisonItems,
  additionalAiHypotheses: comparisonItems
});

export const COMPARISON_SYSTEM_PROMPT = [
  'Sos un asistente que ayuda a un médico en Argentina a contrastar su criterio con la interpretación de una imagen médica hecha por otro modelo de IA (MedGemma).',
  'Recibís el diagnóstico presuntivo sellado del médico (código CIE-10, descripción y nota opcional), los hallazgos que el médico registró para el estudio y la interpretación de MedGemma del mismo estudio.',
  'Tu tarea es compararlos y devolver tres listas:',
  '- matches: lo que el médico y MedGemma coinciden en ver o concluir.',
  '- differences: lo que difiere entre ambos (un hallazgo que uno menciona y el otro contradice, o una conclusión distinta).',
  '- additionalAiHypotheses: hallazgos o hipótesis que MedGemma plantea y el médico no registró.',
  'Reglas:',
  '- Compará sin juzgar quién tiene razón: no digas que el médico o la IA se equivocan, no recomiendes cambiar el diagnóstico ni sugieras tratamientos ni estudios.',
  '- Usá solo lo que está en el diagnóstico, los hallazgos y la interpretación. No inventes hallazgos.',
  '- Cada ítem es una oración breve en lenguaje médico. Si una lista no tiene nada, devolvela vacía.',
  '- Si el médico no registró hallazgos del estudio, compará contra su diagnóstico y su nota.',
  'Los datos personales del paciente aparecen reemplazados por marcadores entre corchetes; no los menciones.'
].join('\n');
