import { z } from 'zod';

import {
  MAX_PAGINATION_LIMIT,
  MIN_PAGINATION_LIMIT,
  MIN_PAGINATION_OFFSET
} from '../constants/general.ts';

export const validIdSchema = z.uuid();

export type ValidId = z.infer<typeof validIdSchema>;

export const paginationQuerySchema = z.strictObject({
  limit: z.coerce.number().int().min(MIN_PAGINATION_LIMIT).max(MAX_PAGINATION_LIMIT),
  offset: z.coerce.number().int().min(MIN_PAGINATION_OFFSET)
});

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
