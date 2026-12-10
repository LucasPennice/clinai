import type { Request, Response } from 'express';
import { anamnesisAnswerSchema, preConsultationParamsSchema } from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import { answerConversation, getConversation } from '@backend/workflows/anamnesis.ts';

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
  }
};
