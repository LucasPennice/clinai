import {
  AiUsageSource,
  type PreConsultation,
  PreConsultationSummaryStatus,
  type SummaryAlarmSymptom
} from '@clinai/domain';
import type { Transaction } from '@backend/infra/db.ts';
import type { HceHistory } from '@backend/infra/hce.ts';
import {
  FIRST_SUMMARY_VERSION,
  SUMMARY_ATTEMPT_TIMEOUT_MS,
  SUMMARY_MAX_TOKENS,
  SUMMARY_SYSTEM_PROMPT,
  summaryOutputSchema
} from './constants.ts';
import { buildSummaryPrompt } from './helpers/buildSummaryPrompt.ts';
import { toDoctorContent } from './helpers/toDoctorContent.ts';
import { summaryRepository } from './summary.repository.ts';
import type { PatientSummaryView, StoredSummary, SummaryOutput } from './types.ts';

const findGenerating = async (preConsultationId: PreConsultation['id']) => {
  const summary = await summaryRepository.findByPreConsultation(preConsultationId);

  return summary?.status === PreConsultationSummaryStatus.Generating ? summary : null;
};

const buildGenerationRequest = (input: { transcript: string; history: HceHistory | null }) => ({
  source: AiUsageSource.ClinicalSummary,
  system: SUMMARY_SYSTEM_PROMPT,
  messages: [{ role: 'user' as const, content: buildSummaryPrompt(input) }],
  output: summaryOutputSchema,
  maxTokens: SUMMARY_MAX_TOKENS,
  effort: 'medium' as const,
  attemptTimeoutMs: SUMMARY_ATTEMPT_TIMEOUT_MS,
  transientRetries: 0
});

const saveFirstVersion = async (
  generated: {
    summary: StoredSummary;
    output: SummaryOutput;
    alarmSymptoms: SummaryAlarmSymptom[];
    includesHceHistory: boolean;
  },
  transaction: Transaction
) => {
  const isReady = await summaryRepository.moveStatus(
    generated.summary.id,
    PreConsultationSummaryStatus.Generating,
    PreConsultationSummaryStatus.Ready,
    transaction
  );

  if (!isReady) return;

  await summaryRepository.insertVersion(
    {
      summaryId: generated.summary.id,
      number: FIRST_SUMMARY_VERSION,
      doctorContent: toDoctorContent(generated.output, generated.alarmSymptoms),
      plainLanguageContent: generated.output.plainLanguageVersion,
      includesHceHistory: generated.includesHceHistory
    },
    transaction
  );
};

const markNotGenerated = (summary: StoredSummary, transaction: Transaction) =>
  summaryRepository.moveStatus(
    summary.id,
    PreConsultationSummaryStatus.Generating,
    PreConsultationSummaryStatus.NotGenerated,
    transaction
  );

const findPatientView = async (
  preConsultationId: PreConsultation['id']
): Promise<PatientSummaryView | null> => {
  const summary = await summaryRepository.findByPreConsultation(preConsultationId);

  if (!summary) return null;

  const [version, corrections, correctionBatches] = await Promise.all([
    summaryRepository.findLatestVersion(summary.id),
    summaryRepository.listCorrections(summary.id),
    summaryRepository.countCorrectionBatches(summary.id)
  ]);

  return {
    status: summary.status,
    confirmedByPatientAt: summary.confirmedByPatientAt,
    version,
    corrections,
    correctionBatches
  };
};

export const summaryService = {
  findPatientView,
  startGeneration: summaryRepository.insertGenerating,
  findGenerating,
  buildGenerationRequest,
  saveFirstVersion,
  markNotGenerated
};
