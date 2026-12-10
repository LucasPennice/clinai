import { z } from 'zod';
import { PlainLanguageSummarySection } from '@clinai/domain';

export const SUMMARY_ATTEMPT_TIMEOUT_MS = 60_000;

export const SUMMARY_MAX_TOKENS = 4_096;

export const FIRST_SUMMARY_VERSION = 1;

const MAX_SUMMARY_TEXT_LENGTH = 1_000;

const MAX_SUMMARY_ITEMS = 10;

const summaryText = z.string().trim().min(1).max(MAX_SUMMARY_TEXT_LENGTH);

export const summaryOutputSchema = z.object({
  doctorVersion: z.object({
    reasonForVisit: summaryText,
    symptoms: z
      .array(
        z.object({
          description: summaryText,
          onset: summaryText,
          intensity: summaryText,
          evolution: summaryText
        })
      )
      .max(MAX_SUMMARY_ITEMS),
    currentMedication: summaryText,
    allergies: summaryText,
    medicalHistory: summaryText,
    hceDiscrepancies: z
      .array(z.object({ topic: summaryText, patientReport: summaryText, hceRecord: summaryText }))
      .max(MAX_SUMMARY_ITEMS)
  }),
  plainLanguageVersion: z.object({
    [PlainLanguageSummarySection.ReasonForVisit]: summaryText,
    [PlainLanguageSummarySection.Since]: summaryText,
    [PlainLanguageSummarySection.OtherSymptoms]: summaryText,
    [PlainLanguageSummarySection.Medication]: summaryText,
    [PlainLanguageSummarySection.Allergies]: summaryText
  })
});

export const SUMMARY_SYSTEM_PROMPT = [
  'Sos el asistente de una pre-consulta médica en Argentina. Recibís la conversación del paciente con el cuestionario previo a su turno y, si está disponible, sus antecedentes de la historia clínica electrónica (HCE).',
  'Tu tarea es armar dos versiones del resumen: una para el médico (doctorVersion) y otra para que el paciente la revise (plainLanguageVersion).',
  'Reglas:',
  '- Usá solo lo que está en la conversación y en la HCE. No inventes datos, no completes con suposiciones y no agregues síntomas que el paciente no contó.',
  '- No diagnostiques, no nombres enfermedades posibles y no recomiendes tratamientos ni estudios.',
  '- Si un dato no aparece, escribí "No refiere" (médico) o "No lo contaste" (paciente).',
  '- Si lo que dice el paciente no coincide con la HCE (por ejemplo niega alergias y la HCE registra una), agregalo en hceDiscrepancies con lo que dijo el paciente y lo que dice la HCE, sin decidir cuál es correcto.',
  '- doctorVersion va en lenguaje médico, breve y ordenado. En medicalHistory juntá los antecedentes que contó el paciente con los de la HCE.',
  '- plainLanguageVersion va en español rioplatense simple, con voseo, hablándole al paciente y sin términos técnicos.',
  'Los datos personales del paciente aparecen reemplazados por marcadores entre corchetes; no los menciones.'
].join('\n');

export const REGENERATION_SYSTEM_PROMPT = [
  'Sos el asistente de una pre-consulta médica en Argentina. Recibís un resumen de pre-consulta en dos versiones (doctorVersion para el médico y plainLanguageVersion para el paciente) y las correcciones que el paciente hizo a la versión que leyó.',
  'Tu tarea es devolver las dos versiones actualizadas con esas correcciones.',
  'Reglas:',
  '- Lo que dice el paciente en sus correcciones prevalece sobre el resumen anterior. Actualizá las dos versiones para que digan lo mismo.',
  '- Mantené igual todo lo que las correcciones no tocan.',
  '- No inventes datos, no diagnostiques y no recomiendes tratamientos ni estudios.',
  '- Si una corrección contradice la HCE, dejá la discrepancia en hceDiscrepancies con lo que dice ahora el paciente y lo que dice la HCE, sin decidir cuál es correcto.',
  '- doctorVersion va en lenguaje médico, breve y ordenado. plainLanguageVersion va en español rioplatense simple, con voseo y sin términos técnicos.',
  'Los datos personales del paciente aparecen reemplazados por marcadores entre corchetes; no los menciones.'
].join('\n');
