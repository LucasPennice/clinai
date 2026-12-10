import { z } from 'zod';
import { AgendaFilter } from '@clinai/domain';

import { validIdSchema } from './utils.schema.ts';

export const appointmentParamsSchema = z.strictObject({
  appointmentId: validIdSchema
});

export type AppointmentParams = z.infer<typeof appointmentParamsSchema>;

export const agendaQuerySchema = z.strictObject({
  date: z.iso.date().optional(),
  filter: z.enum(AgendaFilter).default(AgendaFilter.All)
});

export type AgendaQuery = z.infer<typeof agendaQuerySchema>;

export type AgendaQueryInput = z.input<typeof agendaQuerySchema>;
