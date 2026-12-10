import { z } from 'zod';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import {
  AiImageInterpretationStatus,
  AppErrorCode,
  type StudyFormat,
  type StudyType
} from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { env } from '@backend/infra/env.ts';
import { fetchExternal } from '@backend/infra/fetchExternal.ts';

const MEDGEMMA_DEADLINE_MS = 90_000;

const interpretationSchema = z.object({
  status: z.enum([AiImageInterpretationStatus.Completed, AiImageInterpretationStatus.Unsupported]),
  studyType: z.string(),
  model: z.string(),
  modelVersion: z.string(),
  interpretation: z.string().nullable()
});

export type MedgemmaInterpretation = z.infer<typeof interpretationSchema>;

export interface StudyImageInput {
  studyType: StudyType;
  mediaType: StudyFormat;
  data: Uint8Array;
}

const serviceUnavailable = (cause: unknown) =>
  new BaseError(HttpStatus.ServiceUnavailable, AppErrorCode.SERVICE_UNAVAILABLE, undefined, {
    cause
  });

export const interpretStudyImage = async (
  input: StudyImageInput
): Promise<MedgemmaInterpretation> => {
  const response = await fetchExternal(`${env.MEDGEMMA_URL}/v1/interpretations`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.MEDGEMMA_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      studyType: input.studyType,
      image: { mediaType: input.mediaType, data: Buffer.from(input.data).toString('base64') }
    }),
    deadlineMs: MEDGEMMA_DEADLINE_MS
  });

  if (!response.ok) throw serviceUnavailable(new Error(`MedGemma answered ${response.status}`));

  const [body, bodyError] = await tryCatch(response.json());
  const parsed = interpretationSchema.safeParse(body);

  if (bodyError || !parsed.success) throw serviceUnavailable(bodyError ?? parsed.error);

  return parsed.data;
};
