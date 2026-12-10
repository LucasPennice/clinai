import { StudyType } from '@clinai/domain';
import type { ComparisonPromptInput } from '../types.ts';

const STUDY_NAMES: Record<StudyType, string> = {
  [StudyType.ChestXray]: 'Radiografía de tórax',
  [StudyType.OtherXray]: 'Otra radiografía',
  [StudyType.LabAnalysis]: 'Análisis de laboratorio',
  [StudyType.OtherReport]: 'Otro informe'
};

export const buildComparisonPrompt = (input: ComparisonPromptInput) =>
  [
    `Estudio: ${STUDY_NAMES[input.studyType]}`,
    '',
    'Diagnóstico presuntivo sellado del médico:',
    `${input.icd10Code} ${input.icd10Description}`,
    `Nota del médico: ${input.note ?? 'Sin nota'}`,
    '',
    'Hallazgos del médico en este estudio:',
    input.finding ?? 'El médico no registró hallazgos de este estudio.',
    '',
    'Interpretación de MedGemma:',
    input.interpretation,
    '',
    'Compará el criterio del médico con la interpretación de MedGemma.'
  ].join('\n');
