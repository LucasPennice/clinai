import type { Request, Response } from 'express';
import {
  anamnesisAnswerSchema,
  pendingFollowUpActionSchema,
  preConsultationParamsSchema
} from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import {
  answerConversation,
  getConversation,
  retryFollowUp,
  skipFollowUp
} from '@backend/workflows/anamnesis.ts';

export const anamnesisController = {
  getConversation: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);

    return respond.ok(response, await getConversation(response.locals.actor, preConsultationId));
  },

  answer: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);
    const body = respond.parseOrThrow(anamnesisAnswerSchema, request.body);

    return respond.ok(
      response,
      await answerConversation(response.locals.actor, preConsultationId, body)
    );
  },
  retryFollowUp: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);
    const body = respond.parseOrThrow(pendingFollowUpActionSchema, request.body);

    return respond.ok(
      response,
      await retryFollowUp(response.locals.actor, preConsultationId, body)
    );
  },

  skipFollowUp: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);
    const body = respond.parseOrThrow(pendingFollowUpActionSchema, request.body);

    return respond.ok(response, await skipFollowUp(response.locals.actor, preConsultationId, body));
  }
};
