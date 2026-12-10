import { z } from 'zod';
import { validIdSchema } from './utils.schema.ts';

export const appointmentParamsSchema = z.strictObject({
  appointmentId: validIdSchema
});

export type AppointmentParams = z.infer<typeof appointmentParamsSchema>;
