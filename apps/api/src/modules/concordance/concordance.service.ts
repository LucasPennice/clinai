import { LOW_CONCORDANCE_PERIOD_DAYS } from '@clinai/api';
import type { Doctor, PreConsultation } from '@clinai/domain';
import { now } from '@backend/infra/clock.ts';
import type { Transaction } from '@backend/infra/db.ts';
import { toClinicDate } from '@backend/utils/clinicTime/toClinicDate.ts';
import { concordanceRepository } from './concordance.repository.ts';
import { toLowConcordanceNotice } from './helpers/toLowConcordanceNotice.ts';
import { toStudyAiAnalysisDto } from './helpers/toStudyAiAnalysisDto.ts';
import type { NewConcordanceEvaluation } from './types.ts';

const DAY_MS = 24 * 60 * 60 * 1000;

const listStudyAnalyses = async (preConsultationId: PreConsultation['id'] | null) =>
  preConsultationId
    ? (await concordanceRepository.listStudyAnalyses(preConsultationId)).map(toStudyAiAnalysisDto)
    : [];

const findLowConcordanceNotice = async (doctorId: Doctor['id']) => {
  const to = now();
  const from = new Date(to.getTime() - LOW_CONCORDANCE_PERIOD_DAYS * DAY_MS);
  const counts = await concordanceRepository.countRecentChestXrayEvaluations(doctorId, from);

  return toLowConcordanceNotice(counts, { from: toClinicDate(from), to: toClinicDate(to) });
};

const recordEvaluation = async (evaluation: NewConcordanceEvaluation, transaction: Transaction) =>
  concordanceRepository.insertEvaluation(evaluation, transaction);

export const concordanceService = {
  listStudyAnalyses,
  findLowConcordanceNotice,
  lockInterpretation: concordanceRepository.lockInterpretation,
  recordEvaluation
};
