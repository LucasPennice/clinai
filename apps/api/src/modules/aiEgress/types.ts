import type { z } from 'zod';
import type { PreConsultation } from '@clinai/domain';
import type { ClaudeEffort, ClaudeMessage } from '@backend/infra/claude.ts';
import type { aiUsage } from '@backend/schema/index.ts';

export type AiUsageSource = (typeof aiUsage.$inferInsert)['source'];

export interface PseudonymizedSubject {
  firstName: string;
  lastName: string;
  dni: string;
  birthDate: string;
  phone: string | null;
  email: string | null;
  hceId: string | null;
}

export type ReidentificationMap = ReadonlyMap<string, string>;

export interface StructuredGenerationRequest<TOutput extends z.ZodType> {
  source: AiUsageSource;
  preConsultationId: PreConsultation['id'] | null;
  subject: PseudonymizedSubject;
  system: string;
  messages: ClaudeMessage[];
  output: TOutput;
  maxTokens: number;
  effort: ClaudeEffort;
  attemptTimeoutMs?: number;
  transientRetries?: number;
}
