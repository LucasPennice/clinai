import type { z } from 'zod';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode } from '@clinai/domain';
import { tryCatchSync } from '@clinai/utils';
import type { ClaudeReply } from '@backend/infra/claude.ts';
import type { ReidentificationMap } from '../types.ts';
import { reidentify } from './reidentify.ts';

const unusableReply = (cause: unknown) =>
  new BaseError(HttpStatus.ServiceUnavailable, AppErrorCode.SERVICE_UNAVAILABLE, undefined, {
    cause
  });

export const parseReplyOrThrow = <TOutput extends z.ZodType>(
  reply: ClaudeReply,
  output: TOutput,
  reidentificationMap: ReidentificationMap
): z.infer<TOutput> => {
  if (!reply.completed) throw unusableReply('Claude did not finish its reply');

  const [json, jsonError] = tryCatchSync((): unknown => JSON.parse(reply.text));

  if (jsonError) throw unusableReply(jsonError);

  const parsed = output.safeParse(reidentify(json, reidentificationMap));

  if (!parsed.success) throw unusableReply(parsed.error);

  return parsed.data;
};
