import type { Request, Response } from 'express';
import { icd10SearchQuerySchema } from '@clinai/api';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import { searchIcd10Codes } from '@backend/workflows/icd10.ts';

export const icd10Controller = {
  search: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const query = respond.parseOrThrow(icd10SearchQuerySchema, request.query);

    return respond.ok(response, await searchIcd10Codes(response.locals.actor, query));
  }
};
