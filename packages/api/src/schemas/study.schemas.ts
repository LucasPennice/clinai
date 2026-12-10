import { z } from 'zod';
import { StudyType } from '@clinai/domain';

import { validIdSchema } from './utils.schema.ts';

export const studyParamsSchema = z.strictObject({
  preConsultationId: validIdSchema,
  studyId: validIdSchema
});

export type StudyParams = z.infer<typeof studyParamsSchema>;

export const studyContentParamsSchema = z.strictObject({
  studyId: validIdSchema
});

export type StudyContentParams = z.infer<typeof studyContentParamsSchema>;

export const uploadStudyFieldsSchema = z.strictObject({
  studyId: validIdSchema,
  type: z.enum(StudyType),
  studyDate: z.iso.date()
});

export type UploadStudyFields = z.infer<typeof uploadStudyFieldsSchema>;

export const UPLOAD_STUDY_FILE_FIELD = 'file';
