import type { Request, Response } from 'express';
import { indicatorCasesParamsSchema, indicatorsQuerySchema } from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import {
  exportIndicators,
  getIndicators,
  listIndicatorCases
} from '@backend/workflows/indicators.ts';

export const indicatorsController = {
  get: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const query = respond.parseOrThrow(indicatorsQuerySchema, request.query);

    return respond.ok(response, await getIndicators(response.locals.actor, query));
  },

  listCases: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { indicator } = respond.parseOrThrow(indicatorCasesParamsSchema, request.params);
    const query = respond.parseOrThrow(indicatorsQuerySchema, request.query);

    return respond.ok(response, await listIndicatorCases(response.locals.actor, indicator, query));
  },

  export: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const query = respond.parseOrThrow(indicatorsQuerySchema, request.query);

    return respond.csv(response, await exportIndicators(response.locals.actor, query));
  }
};
