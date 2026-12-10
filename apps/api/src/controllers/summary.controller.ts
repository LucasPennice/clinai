import type { Request, Response } from 'express';
import { preConsultationParamsSchema } from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import { getPatientSummary } from '@backend/workflows/summary.ts';

export const summaryController = {
  getForPatient: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);

    return respond.ok(response, await getPatientSummary(response.locals.actor, preConsultationId));
  }
};
