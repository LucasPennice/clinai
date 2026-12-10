import type { Request, Response } from 'express';
import { agendaQuerySchema, appointmentParamsSchema } from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import { getAppointment, getMyAgenda } from '@backend/workflows/appointment.ts';

export const appointmentController = {
  getMyAgenda: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const query = respond.parseOrThrow(agendaQuerySchema, request.query);

    return respond.ok(response, await getMyAgenda(response.locals.actor, query));
  },

  getAppointment: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { appointmentId } = respond.parseOrThrow(appointmentParamsSchema, request.params);

    return respond.ok(response, await getAppointment(response.locals.actor, appointmentId));
  }
};
