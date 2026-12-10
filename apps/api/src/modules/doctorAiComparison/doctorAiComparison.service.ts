import { AiUsageSource, type DoctorAiComparison, DoctorAiComparisonStatus } from '@clinai/domain';
import { now } from '@backend/infra/clock.ts';
import {
  COMPARISON_ATTEMPT_TIMEOUT_MS,
  COMPARISON_MAX_TOKENS,
  COMPARISON_SYSTEM_PROMPT,
  comparisonOutputSchema
} from './constants.ts';
import { doctorAiComparisonRepository } from './doctorAiComparison.repository.ts';
import { buildComparisonPrompt } from './helpers/buildComparisonPrompt.ts';
import type { ComparisonOutput, ComparisonPromptInput } from './types.ts';

const buildGenerationRequest = (input: ComparisonPromptInput) => ({
  source: AiUsageSource.DoctorAiComparison,
  system: COMPARISON_SYSTEM_PROMPT,
  messages: [{ role: 'user' as const, content: buildComparisonPrompt(input) }],
  output: comparisonOutputSchema,
  maxTokens: COMPARISON_MAX_TOKENS,
  effort: 'medium' as const,
  attemptTimeoutMs: COMPARISON_ATTEMPT_TIMEOUT_MS,
  transientRetries: 0
});

const saveReady = (comparisonId: DoctorAiComparison['id'], content: ComparisonOutput) =>
  doctorAiComparisonRepository.finish(
    comparisonId,
    { status: DoctorAiComparisonStatus.Ready, content },
    now()
  );

const markFailed = (comparisonId: DoctorAiComparison['id']) =>
  doctorAiComparisonRepository.finish(
    comparisonId,
    { status: DoctorAiComparisonStatus.Failed, content: null },
    now()
  );

export const doctorAiComparisonService = {
  createForSealedDiagnosis: doctorAiComparisonRepository.createForSealedDiagnosis,
  createForInterpretation: doctorAiComparisonRepository.createForInterpretation,
  findGenerationInput: doctorAiComparisonRepository.findGenerationInput,
  buildGenerationRequest,
  saveReady,
  markFailed
};
