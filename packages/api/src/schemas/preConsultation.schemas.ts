import { z } from 'zod';
import { CurrentQuestionKind, QuestionNodeType } from '@clinai/domain';

import {
  MAX_ANSWER_TEXT_LENGTH,
  MAX_CONSENT_TEXT_VERSION_LENGTH,
  MAX_SCALE_VALUE,
  MIN_SCALE_VALUE
} from '../constants/anamnesis.ts';
import { validIdSchema } from './utils.schema.ts';

const answerTextSchema = z.string().trim().min(1).max(MAX_ANSWER_TEXT_LENGTH);

export const preConsultationParamsSchema = z.strictObject({
  preConsultationId: validIdSchema
});

export type PreConsultationParams = z.infer<typeof preConsultationParamsSchema>;

export const acceptAiConsentSchema = z.strictObject({
  clientRequestId: validIdSchema,
  textVersion: z.string().trim().min(1).max(MAX_CONSENT_TEXT_VERSION_LENGTH)
});

export type AcceptAiConsentRequest = z.infer<typeof acceptAiConsentSchema>;

export const rejectAiConsentSchema = z.strictObject({
  clientRequestId: validIdSchema
});

export type RejectAiConsentRequest = z.infer<typeof rejectAiConsentSchema>;

const openAnswerSchema = z.strictObject({
  type: z.literal(QuestionNodeType.Open),
  clientMessageId: validIdSchema,
  nodeId: validIdSchema,
  text: answerTextSchema
});

const singleChoiceAnswerSchema = z.strictObject({
  type: z.literal(QuestionNodeType.SingleChoice),
  clientMessageId: validIdSchema,
  nodeId: validIdSchema,
  optionId: validIdSchema,
  otherText: answerTextSchema.optional()
});

const multipleSelectionAnswerSchema = z.strictObject({
  type: z.literal(QuestionNodeType.MultipleSelection),
  clientMessageId: validIdSchema,
  nodeId: validIdSchema,
  optionIds: z
    .array(validIdSchema)
    .min(1)
    .refine((optionIds) => new Set(optionIds).size === optionIds.length),
  otherText: answerTextSchema.optional()
});

const scaleAnswerSchema = z.strictObject({
  type: z.literal(QuestionNodeType.Scale),
  clientMessageId: validIdSchema,
  nodeId: validIdSchema,
  value: z.number().int().min(MIN_SCALE_VALUE).max(MAX_SCALE_VALUE)
});

const aiFollowUpAnswerSchema = z.strictObject({
  type: z.literal(CurrentQuestionKind.AiFollowUp),
  clientMessageId: validIdSchema,
  followUpId: validIdSchema,
  text: answerTextSchema
});

export const anamnesisAnswerSchema = z.discriminatedUnion('type', [
  openAnswerSchema,
  singleChoiceAnswerSchema,
  multipleSelectionAnswerSchema,
  scaleAnswerSchema,
  aiFollowUpAnswerSchema
]);

export type AnamnesisAnswerRequest = z.infer<typeof anamnesisAnswerSchema>;

export const pendingFollowUpActionSchema = z.strictObject({
  clientRequestId: validIdSchema
});

export type PendingFollowUpActionRequest = z.infer<typeof pendingFollowUpActionSchema>;
