import type { z } from 'zod';
import { createStructuredMessage } from '@backend/infra/claude.ts';
import { now } from '@backend/infra/clock.ts';
import { aiEgressRepository } from './aiEgress.repository.ts';
import { costInUsd } from './helpers/costInUsd.ts';
import { createPseudonymizer } from './helpers/createPseudonymizer.ts';
import { parseReplyOrThrow } from './helpers/parseReplyOrThrow.ts';
import type { StructuredGenerationRequest } from './types.ts';

const generateStructured = async <TOutput extends z.ZodType>(
  request: StructuredGenerationRequest<TOutput>
): Promise<z.infer<TOutput>> => {
  const { pseudonymize, reidentificationMap } = createPseudonymizer(request.subject, now());

  const reply = await createStructuredMessage({
    system: pseudonymize(request.system),
    messages: request.messages.map((message) => ({
      role: message.role,
      content: pseudonymize(message.content)
    })),
    output: request.output,
    maxTokens: request.maxTokens,
    effort: request.effort,
    attemptTimeoutMs: request.attemptTimeoutMs,
    transientRetries: request.transientRetries
  });

  await aiEgressRepository.recordUsage({
    source: request.source,
    preConsultationId: request.preConsultationId,
    ...reply.usage,
    costUsd: costInUsd(reply.usage)
  });

  return parseReplyOrThrow(reply, request.output, reidentificationMap);
};

export const aiEgressService = { generateStructured };
