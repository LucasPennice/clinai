import { z } from 'zod';
import { PlainLanguageSummarySection } from '@clinai/domain';

import { MAX_SUMMARY_CORRECTION_TEXT_LENGTH } from '../constants/summary.ts';
import { validIdSchema } from './utils.schema.ts';

const summaryCorrectionSchema = z.strictObject({
  section: z.enum(PlainLanguageSummarySection),
  text: z.string().trim().min(1).max(MAX_SUMMARY_CORRECTION_TEXT_LENGTH)
});

export const applySummaryCorrectionsSchema = z.strictObject({
  clientRequestId: validIdSchema,
  corrections: z
    .array(summaryCorrectionSchema)
    .min(1)
    .max(Object.keys(PlainLanguageSummarySection).length)
    .refine(
      (corrections) =>
        new Set(corrections.map(({ section }) => section)).size === corrections.length
    )
});

export type ApplySummaryCorrectionsRequest = z.infer<typeof applySummaryCorrectionsSchema>;

export const confirmSummarySchema = z.strictObject({
  clientRequestId: validIdSchema
});

export type ConfirmSummaryRequest = z.infer<typeof confirmSummarySchema>;
