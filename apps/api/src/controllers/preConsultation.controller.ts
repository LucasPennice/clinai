import type { Request, Response } from 'express';
import {
  acceptAiConsentSchema,
  preConsultationParamsSchema,
  rejectAiConsentSchema
} from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import {
  acceptAiConsent,
  listMyPreConsultations,
  rejectAiConsent
} from '@backend/workflows/preConsultation.ts';

export const preConsultationController = {
  listMine: async (_request: Request, response: Response<unknown, ActorLocals>) =>
    respond.ok(response, await listMyPreConsultations(response.locals.actor)),

  acceptConsent: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);
    const body = respond.parseOrThrow(acceptAiConsentSchema, request.body);

    return respond.ok(
      response,
      await acceptAiConsent(response.locals.actor, preConsultationId, body)
    );
  },

  rejectConsent: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);
    const body = respond.parseOrThrow(rejectAiConsentSchema, request.body);

    return respond.ok(
      response,
      await rejectAiConsent(response.locals.actor, preConsultationId, body)
    );
  }
};
