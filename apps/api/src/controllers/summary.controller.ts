import type { Request, Response } from 'express';
import {
  applySummaryCorrectionsSchema,
  confirmSummarySchema,
  preConsultationParamsSchema
} from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import {
  applySummaryCorrections,
  confirmSummary,
  getPatientSummary
} from '@backend/workflows/summary.ts';

export const summaryController = {
  getForPatient: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);

    return respond.ok(response, await getPatientSummary(response.locals.actor, preConsultationId));
  },

  applyCorrections: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);
    const body = respond.parseOrThrow(applySummaryCorrectionsSchema, request.body);

    return respond.ok(
      response,
      await applySummaryCorrections(response.locals.actor, preConsultationId, body)
    );
  },

  confirm: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);
    const body = respond.parseOrThrow(confirmSummarySchema, request.body);

    return respond.ok(
      response,
      await confirmSummary(response.locals.actor, preConsultationId, body)
    );
  }
};
