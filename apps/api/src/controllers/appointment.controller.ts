import type { Request, Response } from 'express';
import { appointmentParamsSchema } from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import { getAppointment, listMyAppointments } from '@backend/workflows/appointment.ts';

export const appointmentController = {
  listMyAppointments: async (_request: Request, response: Response<unknown, ActorLocals>) =>
    respond.ok(response, await listMyAppointments(response.locals.actor)),

  getAppointment: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { appointmentId } = respond.parseOrThrow(appointmentParamsSchema, request.params);

    return respond.ok(response, await getAppointment(response.locals.actor, appointmentId));
  }
};
