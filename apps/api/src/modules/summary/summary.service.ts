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
  REGENERATION_SYSTEM_PROMPT,
  SUMMARY_ATTEMPT_TIMEOUT_MS,
  SUMMARY_MAX_TOKENS,
  SUMMARY_SYSTEM_PROMPT,
  summaryOutputSchema
} from './constants.ts';
import { buildRegenerationPrompt } from './helpers/buildRegenerationPrompt.ts';
import { buildSummaryPrompt } from './helpers/buildSummaryPrompt.ts';
import { toDoctorContent } from './helpers/toDoctorContent.ts';
import { summaryRepository } from './summary.repository.ts';
import { summaryChecker } from './summary.checker.ts';
import type {
  DoctorSummaryView,
  PatientSummaryView,
  StoredSummary,
  StoredSummaryVersion,
  SummaryCorrectionRow,
  SummaryOutput
} from './types.ts';

const generationSettings = {
  output: summaryOutputSchema,
  maxTokens: SUMMARY_MAX_TOKENS,
  effort: 'medium' as const,
  attemptTimeoutMs: SUMMARY_ATTEMPT_TIMEOUT_MS,
  transientRetries: 0
};

const buildGenerationRequest = (input: { transcript: string; history: HceHistory | null }) => ({
  ...generationSettings,
  source: AiUsageSource.ClinicalSummary,
  system: SUMMARY_SYSTEM_PROMPT,
  messages: [{ role: 'user' as const, content: buildSummaryPrompt(input) }]
});

const findRegenerationInput = async (summary: StoredSummary) => {
  const [previous, corrections] = await Promise.all([
    summaryRepository.findLatestStoredVersion(summary.id),
    summaryRepository.listPendingCorrections(summary.id)
  ]);

  return previous ? { previous, corrections } : null;
};

const buildRegenerationRequest = (input: {
  previous: StoredSummaryVersion;
  corrections: SummaryCorrectionRow[];
}) => ({
  ...generationSettings,
  source: AiUsageSource.SummaryRegeneration,
  system: REGENERATION_SYSTEM_PROMPT,
  messages: [
    {
      role: 'user' as const,
      content: buildRegenerationPrompt({
        doctorContent: input.previous.doctorContent,
        plainLanguageContent: input.previous.plainLanguageContent,
        corrections: input.corrections
      })
    }
  ]
});

const saveRegeneratedVersion = async (
  regenerated: {
    summary: StoredSummary;
    previous: StoredSummaryVersion;
    corrections: SummaryCorrectionRow[];
    output: SummaryOutput;
  },
  transaction: Transaction
) => {
  const isReady = await summaryRepository.moveStatus(
    regenerated.summary.id,
    PreConsultationSummaryStatus.Updating,
    PreConsultationSummaryStatus.Ready,
    transaction
  );

  if (!isReady) return;

  const number = regenerated.previous.number + 1;

  await summaryRepository.insertVersion(
    {
      summaryId: regenerated.summary.id,
      number,
      doctorContent: toDoctorContent(
        regenerated.output,
        regenerated.previous.doctorContent.alarmSymptoms
      ),
      plainLanguageContent: regenerated.output.plainLanguageVersion,
      includesHceHistory: regenerated.previous.includesHceHistory
    },
    transaction
  );

  await summaryRepository.markCorrectionsIncorporated(
    regenerated.corrections.map((correction) => correction.id),
    number,
    transaction
  );
};

const keepPreviousVersion = (summary: StoredSummary, transaction: Transaction) =>
  summaryRepository.moveStatus(
    summary.id,
    PreConsultationSummaryStatus.Updating,
    PreConsultationSummaryStatus.Ready,
    transaction
  );

const applyCorrections = async (
  batch: {
    preConsultationId: PreConsultation['id'];
    batchRequestId: string;
    corrections: { section: SummaryCorrectionRow['section']; text: string }[];
  },
  transaction: Transaction
) => {
  const summary = summaryChecker.checkFoundOrThrow(
    await summaryRepository.lockByPreConsultation(batch.preConsultationId, transaction)
  );

  if (await summaryRepository.hasBatch(summary.id, batch.batchRequestId, transaction)) {
    return { isNewBatch: false };
  }

  summaryChecker.checkNotConfirmedOrThrow(summary);
  summaryChecker.checkReadyOrThrow(summary);
  summaryChecker.checkBatchesLeftOrThrow(
    await summaryRepository.countCorrectionBatches(summary.id, transaction)
  );

  await summaryRepository.insertCorrections(
    batch.corrections.map((correction) => ({
      summaryId: summary.id,
      batchRequestId: batch.batchRequestId,
      section: correction.section,
      text: correction.text
    })),
    transaction
  );
  await summaryRepository.moveStatus(
    summary.id,
    PreConsultationSummaryStatus.Ready,
    PreConsultationSummaryStatus.Updating,
    transaction
  );

  return { isNewBatch: true };
};

const confirm = async (
  request: { preConsultationId: PreConsultation['id']; clientRequestId: string },
  transaction: Transaction
) => {
  const summary = summaryChecker.checkFoundOrThrow(
    await summaryRepository.lockByPreConsultation(request.preConsultationId, transaction)
  );

  if (summaryChecker.isSameConfirmRequest(summary, request.clientRequestId)) {
    return { isNewConfirmation: false };
  }

  summaryChecker.checkNotConfirmedOrThrow(summary);
  summaryChecker.checkReadyOrThrow(summary);

  await summaryRepository.markConfirmed(summary.id, request.clientRequestId, transaction);

  return { isNewConfirmation: true };
};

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

const findDoctorView = async (
  preConsultationId: PreConsultation['id']
): Promise<DoctorSummaryView | null> => {
  const summary = await summaryRepository.findByPreConsultation(preConsultationId);

  if (!summary) return null;

  const [version, corrections] = await Promise.all([
    summaryRepository.findLatestStoredVersion(summary.id),
    summaryRepository.listCorrections(summary.id)
  ]);

  return {
    status: summary.status,
    confirmedByPatientAt: summary.confirmedByPatientAt,
    version,
    corrections
  };
};

const findCurrentReasonsForVisit = async (preConsultationIds: PreConsultation['id'][]) => {
  const contents = await summaryRepository.listLatestDoctorContents(preConsultationIds);

  return new Map(
    contents.map(({ preConsultationId, doctorContent }) => [
      preConsultationId,
      doctorContent.reasonForVisit
    ])
  );
};

export const summaryService = {
  findCurrentReasonsForVisit,
  findDoctorView,
  findPatientView,
  startGeneration: summaryRepository.insertGenerating,
  findByPreConsultation: summaryRepository.findByPreConsultation,
  findRegenerationInput,
  buildRegenerationRequest,
  saveRegeneratedVersion,
  keepPreviousVersion,
  applyCorrections,
  confirm,
  buildGenerationRequest,
  saveFirstVersion,
  markNotGenerated
};
