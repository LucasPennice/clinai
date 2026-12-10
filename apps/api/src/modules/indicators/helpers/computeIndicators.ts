import {
  LOW_CONCORDANCE_INDICATOR_MIN_EVALUATIONS,
  LOW_CONCORDANCE_INDICATOR_THRESHOLD_PERCENT
} from '@clinai/api';
import { ConcordanceRating, type IndicatorsDto, UrgencySource } from '@clinai/domain';
import type { IndicatorAppointmentRow, IndicatorData, IndicatorEvaluationRow } from '../types.ts';
import { attentionMs } from './attentionMs.ts';
import { isCompleted } from './isCompleted.ts';
import { isEnabled } from './isEnabled.ts';
import { isSummaryUsageEligible } from './isSummaryUsageEligible.ts';
import { openedBeforeSeal } from './openedBeforeSeal.ts';
import { timeToCompleteMs } from './timeToCompleteMs.ts';
import { microUsdToUsd } from './microUsdToUsd.ts';
import { roundTo } from './roundTo.ts';
import { toAverageMinutes } from './toAverageMinutes.ts';
import { toRatio } from './toRatio.ts';

type IndicatorValues = Omit<IndicatorsDto, 'period' | 'isSampleData' | 'filterOptions'>;

const PERCENT = 100;

const present = <T>(values: (T | null)[]) => values.filter((value): value is T => value !== null);

const toConcordance = (evaluations: IndicatorEvaluationRow[]) => {
  const countOf = (rating: ConcordanceRating) =>
    evaluations.filter((evaluation) => evaluation.rating === rating).length;
  const total = evaluations.length;
  const doesNotMatch = countOf(ConcordanceRating.DoesNotMatch);
  const doesNotMatchPercentage = total === 0 ? null : roundTo((doesNotMatch / total) * PERCENT, 1);

  return {
    matches: countOf(ConcordanceRating.Matches),
    partial: countOf(ConcordanceRating.Partial),
    doesNotMatch,
    total,
    doesNotMatchPercentage,
    isLow:
      total >= LOW_CONCORDANCE_INDICATOR_MIN_EVALUATIONS &&
      (doesNotMatchPercentage ?? 0) > LOW_CONCORDANCE_INDICATOR_THRESHOLD_PERCENT
  };
};

const toUrgencies = (rows: IndicatorAppointmentRow[]) => {
  const urgent = rows.filter((row) => row.isUrgent);
  const groups = new Map<string, { specialtyName: string; source: UrgencySource; count: number }>();

  for (const row of urgent) {
    const source = row.urgencySource ?? UrgencySource.Tree;
    const key = `${row.specialtyName}|${source}`;
    const group = groups.get(key) ?? { specialtyName: row.specialtyName, source, count: 0 };
    groups.set(key, { ...group, count: group.count + 1 });
  }

  return {
    total: urgent.length,
    bySpecialtyAndSource: [...groups.values()].sort(
      (left, right) =>
        left.specialtyName.localeCompare(right.specialtyName) ||
        left.source.localeCompare(right.source)
    )
  };
};

const toAiCost = (rows: IndicatorAppointmentRow[]) => {
  const totalMicroUsd = rows.reduce((sum, row) => sum + row.aiCostMicroUsd, 0);
  const completed = rows.filter(isCompleted).length;

  return {
    totalUsd: microUsdToUsd(totalMicroUsd),
    completed,
    perCompletedUsd: completed === 0 ? null : microUsdToUsd(totalMicroUsd / completed)
  };
};

export const computeIndicators = (data: IndicatorData, at: Date): IndicatorValues => {
  const rows = data.appointments;
  const enabled = rows.filter((row) => isEnabled(row, at));
  const attended = rows.filter((row) => attentionMs(row) !== null);
  const eligible = rows.filter(isSummaryUsageEligible);
  const decided = rows.filter((row) => row.aiConsentAccepted !== null);

  return {
    completion: toRatio(enabled.filter(isCompleted).length, enabled.length),
    timeToComplete: toAverageMinutes(present(rows.map(timeToCompleteMs))),
    consultationDuration: {
      withPreConsultation: toAverageMinutes(present(attended.filter(isCompleted).map(attentionMs))),
      withoutPreConsultation: toAverageMinutes(
        present(attended.filter((row) => !isCompleted(row)).map(attentionMs))
      )
    },
    concordance: toConcordance(data.evaluations),
    summaryUsage: toRatio(eligible.filter(openedBeforeSeal).length, eligible.length),
    urgencies: toUrgencies(rows),
    aiCost: toAiCost(rows),
    consentRejection: toRatio(
      decided.filter((row) => row.aiConsentAccepted === false).length,
      decided.length
    )
  };
};
