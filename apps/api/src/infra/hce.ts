import { z } from 'zod';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, type HceHistory } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { env } from '@backend/infra/env.ts';
import { fetchExternal } from '@backend/infra/fetchExternal.ts';

const HCE_DEADLINE_MS = 5_000;

const hceHistorySchema = z.object({
  conditions: z.array(z.object({ code: z.string(), description: z.string(), since: z.string() })),
  medications: z.array(z.object({ name: z.string(), dose: z.string(), frequency: z.string() })),
  allergies: z.array(z.object({ substance: z.string(), reaction: z.string() })),
  surgeries: z.array(z.object({ procedure: z.string(), year: z.number().int() })),
  encounters: z.array(z.object({ date: z.string(), specialty: z.string(), reason: z.string() }))
}) satisfies z.ZodType<HceHistory>;

export type { HceHistory };

const unavailable = (cause: unknown) =>
  new BaseError(HttpStatus.ServiceUnavailable, AppErrorCode.SERVICE_UNAVAILABLE, undefined, {
    cause
  });

export const fetchHceHistory = async (hceId: string): Promise<HceHistory | null> => {
  const response = await fetchExternal(
    `${env.HCE_BASE_URL}/patients/${encodeURIComponent(hceId)}/history`,
    {
      headers: { Authorization: `Bearer ${env.HCE_API_KEY}` },
      deadlineMs: HCE_DEADLINE_MS
    }
  );

  if (response.status === HttpStatus.NotFound) return null;

  if (!response.ok) throw unavailable(new Error(`HCE answered ${response.status}`));

  const [body] = await tryCatch(response.json());
  const parsed = hceHistorySchema.safeParse(body);

  if (!parsed.success) throw unavailable(parsed.error);

  return parsed.data;
};
