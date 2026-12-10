import type { Request, Response } from 'express';
import {
  BaseError,
  preConsultationParamsSchema,
  studyContentParamsSchema,
  studyParamsSchema,
  uploadStudyFieldsSchema
} from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import type { ActorLocals } from '@backend/middleware/types.ts';
import { respond } from '@backend/respond.ts';
import {
  listStudies,
  openStudyContent,
  removeStudy,
  uploadStudy
} from '@backend/workflows/study.ts';

const fileOrThrow = (request: Request) => {
  if (!request.file) throw new BaseError(HttpStatus.BadRequest, AppErrorCode.BAD_REQUEST);

  return request.file.buffer;
};

export const studyController = {
  list: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);

    return respond.ok(response, await listStudies(response.locals.actor, preConsultationId));
  },

  upload: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId } = respond.parseOrThrow(preConsultationParamsSchema, request.params);
    const fields = respond.parseOrThrow(uploadStudyFieldsSchema, { ...request.body });
    const { study, isNew } = await uploadStudy(
      response.locals.actor,
      preConsultationId,
      fields,
      fileOrThrow(request)
    );

    return respond.ok(response, study, isNew ? HttpStatus.Created : HttpStatus.Ok);
  },

  remove: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { preConsultationId, studyId } = respond.parseOrThrow(studyParamsSchema, request.params);

    await removeStudy(response.locals.actor, preConsultationId, studyId);

    return respond.noContent(response);
  },

  getContent: async (request: Request, response: Response<unknown, ActorLocals>) => {
    const { studyId } = respond.parseOrThrow(studyContentParamsSchema, request.params);

    return respond.stream(response, await openStudyContent(response.locals.actor, studyId));
  }
};
