import { z } from 'zod';
import { applyAppointmentEvent } from '@backend/workflows/appointmentEvent.ts';

const payloadSchema = z.object({ eventId: z.uuid() });

export const appointmentEventsJob = async (payload: unknown) => {
  const { eventId } = payloadSchema.parse(payload);

  await applyAppointmentEvent(eventId);
};
