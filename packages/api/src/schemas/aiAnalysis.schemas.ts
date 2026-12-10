import { z } from 'zod';
import { ConcordanceRating } from '@clinai/domain';

import { MAX_CONCORDANCE_COMMENT_LENGTH } from '../constants/aiAnalysis.ts';
import { validIdSchema } from './utils.schema.ts';

export const concordanceEvaluationParamsSchema = z.strictObject({
  appointmentId: validIdSchema,
  attachedStudyId: validIdSchema
});

export type ConcordanceEvaluationParams = z.infer<typeof concordanceEvaluationParamsSchema>;

export const recordConcordanceEvaluationSchema = z.strictObject({
  rating: z.enum(ConcordanceRating),
  comment: z
    .string()
    .trim()
    .max(MAX_CONCORDANCE_COMMENT_LENGTH)
    .nullish()
    .transform((comment) => (comment ? comment : null))
});

export type RecordConcordanceEvaluationRequest = z.infer<typeof recordConcordanceEvaluationSchema>;

export type RecordConcordanceEvaluationInput = z.input<typeof recordConcordanceEvaluationSchema>;
