import type { Request, Response } from 'express';
import {
  appointmentParamsSchema,
  concordanceEvaluationParamsSchema,
  recordConcordanceEvaluationSchema
} from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import {
  getAppointmentAiAnalysis,
  recordConcordanceEvaluation
} from '@backend/workflows/aiAnalysis.ts';

export const aiAnalysisController = {
  get: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { appointmentId } = respond.parseOrThrow(appointmentParamsSchema, request.params);

    return respond.ok(
      response,
      await getAppointmentAiAnalysis(response.locals.actor, appointmentId)
    );
  },

  evaluateConcordance: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { appointmentId, attachedStudyId } = respond.parseOrThrow(
      concordanceEvaluationParamsSchema,
      request.params
    );
    const evaluation = respond.parseOrThrow(recordConcordanceEvaluationSchema, request.body);

    return respond.ok(
      response,
      await recordConcordanceEvaluation(
        response.locals.actor,
        appointmentId,
        attachedStudyId,
        evaluation
      ),
      HttpStatus.Created
    );
  }
};
