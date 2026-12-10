import { z } from 'zod';

export const FIRST_MESSAGE_ORDER = 1;

export const MAX_FOLLOW_UPS_PER_NODE = 2;

export const FOLLOW_UP_ATTEMPT_TIMEOUT_MS = 8_000;

export const FOLLOW_UP_TRANSIENT_RETRIES = 1;

export const FOLLOW_UP_MAX_TOKENS = 1_024;

export const FOLLOW_UP_STALE_AFTER_MS = 60_000;

const MAX_FOLLOW_UP_QUESTION_LENGTH = 300;

const MAX_FOLLOW_UP_OPTIONS = 4;

const MAX_FOLLOW_UP_OPTION_LENGTH = 60;

export const followUpOutputSchema = z.object({
  question: z.string().trim().min(1).max(MAX_FOLLOW_UP_QUESTION_LENGTH),
  options: z
    .array(z.string().trim().min(1).max(MAX_FOLLOW_UP_OPTION_LENGTH))
    .max(MAX_FOLLOW_UP_OPTIONS),
  isPossibleAlarm: z.boolean()
});

export const FOLLOW_UP_SYSTEM_PROMPT = [
  'Sos el asistente de una pre-consulta médica en Argentina. El paciente responde un cuestionario antes de su turno y, en una pregunta, eligió "Otro" y escribió con sus palabras.',
  'Tu tarea es hacer UNA sola repregunta para entender mejor lo que escribió, así el médico llega con información más clara.',
  'Reglas:',
  '- Una sola pregunta, corta (hasta 300 caracteres), en español rioplatense simple, con voseo y sin términos técnicos.',
  '- No diagnostiques, no nombres enfermedades posibles, no recomiendes tratamientos ni medicación y no tranquilices al paciente.',
  '- No repitas preguntas que ya estén respondidas en la conversación.',
  '- Si sirve, ofrecé de 0 a 4 opciones de respuesta cortas; el paciente también puede escribir.',
  '- Marcá isPossibleAlarm en true solo si lo que contó puede ser un síntoma de alarma que requiere atención urgente (por ejemplo dolor de pecho intenso, falta de aire en reposo, pérdida de conocimiento, debilidad de un lado del cuerpo, sangrado abundante). Si no, false.',
  'Los datos personales del paciente aparecen reemplazados por marcadores entre corchetes; no los menciones.'
].join('\n');
