import { LOW_CONCORDANCE_MIN_EVALUATIONS, LOW_CONCORDANCE_THRESHOLD_PERCENT } from '@clinai/api';
import { type LowConcordanceNoticeDto, StudyType } from '@clinai/domain';
import type { RecentEvaluationCounts } from '../types.ts';

const PERCENT = 100;

export const toLowConcordanceNotice = (
  counts: RecentEvaluationCounts,
  period: { from: string; to: string }
): LowConcordanceNoticeDto | null => {
  if (counts.total < LOW_CONCORDANCE_MIN_EVALUATIONS) return null;

  const percentage = (counts.doesNotMatch / counts.total) * PERCENT;

  if (percentage <= LOW_CONCORDANCE_THRESHOLD_PERCENT) return null;

  return {
    studyType: StudyType.ChestXray,
    doesNotMatchPercentage: Math.round(percentage),
    evaluationCount: counts.total,
    periodFrom: period.from,
    periodTo: period.to
  };
};
