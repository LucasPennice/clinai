import type { Request, Response } from 'express';
import { appointmentParamsSchema, saveDiagnosisDraftSchema } from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import {
  getAppointmentDiagnosis,
  saveDiagnosisDraft,
  sealDiagnosis
} from '@backend/workflows/diagnosis.ts';

export const diagnosisController = {
  get: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { appointmentId } = respond.parseOrThrow(appointmentParamsSchema, request.params);

    return respond.ok(
      response,
      await getAppointmentDiagnosis(response.locals.actor, appointmentId)
    );
  },

  saveDraft: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { appointmentId } = respond.parseOrThrow(appointmentParamsSchema, request.params);
    const draft = respond.parseOrThrow(saveDiagnosisDraftSchema, request.body);

    return respond.ok(
      response,
      await saveDiagnosisDraft(response.locals.actor, appointmentId, draft)
    );
  },

  seal: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { appointmentId } = respond.parseOrThrow(appointmentParamsSchema, request.params);

    return respond.ok(response, await sealDiagnosis(response.locals.actor, appointmentId));
  }
};
