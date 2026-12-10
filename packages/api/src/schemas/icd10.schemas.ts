import { z } from 'zod';

export const MAX_ICD10_QUERY_LENGTH = 100;

export const DEFAULT_ICD10_SEARCH_LIMIT = 20;

export const MAX_ICD10_SEARCH_LIMIT = 50;

export const icd10SearchQuerySchema = z.strictObject({
  query: z.string().trim().min(1).max(MAX_ICD10_QUERY_LENGTH),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(MAX_ICD10_SEARCH_LIMIT)
    .default(DEFAULT_ICD10_SEARCH_LIMIT)
});

export type Icd10SearchQuery = z.infer<typeof icd10SearchQuerySchema>;

export type Icd10SearchQueryInput = z.input<typeof icd10SearchQuerySchema>;
