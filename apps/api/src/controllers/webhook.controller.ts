import type { Request, Response } from 'express';
import { WEBHOOK_SIGNATURE_HEADER } from '@clinai/config';
import { respond } from '@backend/respond.ts';
import { receiveAppointmentEvent } from '@backend/workflows/appointmentEvent.ts';

export const webhookController = {
  receiveAppointmentEvent: async (request: Request, response: Response) =>
    respond.ok(
      response,
      await receiveAppointmentEvent(
        respond.rawBodyOrThrow(request.body),
        request.get(WEBHOOK_SIGNATURE_HEADER)
      )
    )
};
