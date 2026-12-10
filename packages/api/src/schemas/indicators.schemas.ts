import { z } from 'zod';
import { IndicatorKind, IndicatorPeriod } from '@clinai/domain';

import { MAX_INDICATOR_RANGE_DAYS } from '../constants/indicators.ts';
import { validIdSchema } from './utils.schema.ts';

const MS_PER_DAY = 86_400_000;

const spanDays = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / MS_PER_DAY;

export const indicatorsQuerySchema = z
  .strictObject({
    period: z.enum(IndicatorPeriod).default(IndicatorPeriod.ThisMonth),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    doctorId: validIdSchema.optional(),
    specialtyId: validIdSchema.optional()
  })
  .refine((query) => (query.period === IndicatorPeriod.Range) === Boolean(query.from && query.to), {
    path: ['period'],
    message: 'A range needs from and to; other periods take neither'
  })
  .refine((query) => !query.from || !query.to || spanDays(query.from, query.to) >= 0, {
    path: ['to'],
    message: 'to must not be before from'
  })
  .refine(
    (query) =>
      !query.from || !query.to || spanDays(query.from, query.to) < MAX_INDICATOR_RANGE_DAYS,
    { path: ['to'], message: `A range covers at most ${MAX_INDICATOR_RANGE_DAYS} days` }
  );

export type IndicatorsQuery = z.infer<typeof indicatorsQuerySchema>;

export type IndicatorsQueryInput = z.input<typeof indicatorsQuerySchema>;

export const indicatorCasesParamsSchema = z.strictObject({
  indicator: z.enum(IndicatorKind)
});

export type IndicatorCasesParams = z.infer<typeof indicatorCasesParamsSchema>;
