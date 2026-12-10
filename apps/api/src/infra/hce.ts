import { z } from 'zod';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { env } from '@backend/infra/env.ts';
import { fetchExternal } from '@backend/infra/fetchExternal.ts';

const HCE_DEADLINE_MS = 5_000;

const hceHistorySchema = z.object({
  conditions: z.array(z.object({ code: z.string(), description: z.string(), since: z.string() })),
  medications: z.array(z.object({ name: z.string(), dose: z.string(), frequency: z.string() })),
  allergies: z.array(z.object({ substance: z.string(), reaction: z.string() })),
  surgeries: z.array(z.object({ procedure: z.string(), year: z.number().int() })),
  encounters: z.array(z.object({ date: z.string(), specialty: z.string(), reason: z.string() }))
});

export type HceHistory = z.infer<typeof hceHistorySchema>;

export const fetchHceHistory = async (hceId: string): Promise<HceHistory | null> => {
  const response = await fetchExternal(
    `${env.HCE_BASE_URL}/patients/${encodeURIComponent(hceId)}/history`,
    {
      headers: { Authorization: `Bearer ${env.HCE_API_KEY}` },
      deadlineMs: HCE_DEADLINE_MS
    }
  );

  if (response.status === HttpStatus.NotFound) return null;

  if (!response.ok) {
    throw new BaseError(
      HttpStatus.ServiceUnavailable,
      AppErrorCode.SERVICE_UNAVAILABLE,
      undefined,
      {
        cause: new Error(`HCE answered ${response.status}`)
      }
    );
  }

  return hceHistorySchema.parse(await response.json());
};
