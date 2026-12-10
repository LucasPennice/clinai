import { setTimeout as sleep } from 'node:timers/promises';
import { BaseError } from '@clinai/api';
import { HttpStatus } from '@clinai/config';
import { AppErrorCode, type PreConsultation } from '@clinai/domain';
import { tryCatch } from '@clinai/utils';
import { runInTransaction } from '@backend/infra/db.ts';
import { fetchHceHistory, type HceHistory } from '@backend/infra/hce.ts';
import { aiEgressService, type PseudonymizedSubject } from '@backend/modules/aiEgress/index.ts';
import { anamnesisService } from '@backend/modules/anamnesis/index.ts';
import { patientService } from '@backend/modules/patient/index.ts';
import { preConsultationService } from '@backend/modules/preConsultation/index.ts';
import { summaryService } from '@backend/modules/summary/index.ts';

const HCE_HISTORY_ATTEMPTS = 2;

const SUMMARY_GENERATION_ATTEMPTS = 3;

const SUMMARY_RETRY_BASE_DELAY_MS = 2_000;

const internalError = () =>
  new BaseError(HttpStatus.InternalServerError, AppErrorCode.INTERNAL_ERROR);

const subjectOrThrow = async (preConsultationId: PreConsultation['id']) => {
  const target = await preConsultationService.findConversationTarget(preConsultationId);

  if (!target) throw internalError();

  const identity = await patientService.findIdentity(target.patientId);

  if (!identity) throw internalError();

  return identity;
};

const historyOrNone = async (hceId: string | null): Promise<HceHistory | null> => {
  if (!hceId) return null;

  for (let attempt = 1; attempt <= HCE_HISTORY_ATTEMPTS; attempt += 1) {
    const [history, error] = await tryCatch(fetchHceHistory(hceId));

    if (!error) return history;
  }

  return null;
};

const generateWithAttempts = async (
  preConsultationId: PreConsultation['id'],
  subject: PseudonymizedSubject,
  input: { transcript: string; history: HceHistory | null }
) => {
  const request = summaryService.buildGenerationRequest(input);

  for (let attempt = 1; attempt <= SUMMARY_GENERATION_ATTEMPTS; attempt += 1) {
    const [output, error] = await tryCatch(
      aiEgressService.generateStructured({ ...request, preConsultationId, subject })
    );

    if (!error) return output;

    console.error(`Clinical summary attempt ${attempt} failed for ${preConsultationId}`, error);

    if (attempt < SUMMARY_GENERATION_ATTEMPTS) await sleep(SUMMARY_RETRY_BASE_DELAY_MS * attempt);
  }

  return null;
};

export const generateClinicalSummary = async (preConsultationId: PreConsultation['id']) => {
  const summary = await summaryService.findGenerating(preConsultationId);

  if (!summary) return;

  const subject = await subjectOrThrow(preConsultationId);
  const history = await historyOrNone(subject.hceId);
  const { transcript, alarmSymptoms } = await anamnesisService.getSummaryInput(preConsultationId);
  const output = await generateWithAttempts(preConsultationId, subject, { transcript, history });

  await runInTransaction(async (transaction) => {
    if (output) {
      await summaryService.saveFirstVersion(
        { summary, output, alarmSymptoms, includesHceHistory: history !== null },
        transaction
      );
      return;
    }

    const isNotGenerated = await summaryService.markNotGenerated(summary, transaction);

    if (isNotGenerated) {
      await preConsultationService.completeWithoutSummary(preConsultationId, transaction);
    }
  });
};
