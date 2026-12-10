import {
  ConcordanceRating,
  type IndicatorCaseDto,
  IndicatorCaseOutcome,
  IndicatorKind
} from '@clinai/domain';
import type {
  IndicatorAppointmentRow,
  IndicatorData,
  IndicatorEvaluationRow,
  PersonName
} from '../types.ts';
import { attentionMs } from './attentionMs.ts';
import { completionOutcome } from './completionOutcome.ts';
import { isCompleted } from './isCompleted.ts';
import { isEnabled } from './isEnabled.ts';
import { isSummaryUsageEligible } from './isSummaryUsageEligible.ts';
import { openedBeforeSeal } from './openedBeforeSeal.ts';
import { timeToCompleteMs } from './timeToCompleteMs.ts';
import { urgencyOutcome } from './urgencyOutcome.ts';
import { microUsdToUsd } from './microUsdToUsd.ts';
import { toMinutes } from './toMinutes.ts';

export interface CaseListOptions {
  at: Date;
  includePatient: boolean;
}

const RATING_ORDER: Record<ConcordanceRating, number> = {
  [ConcordanceRating.DoesNotMatch]: 0,
  [ConcordanceRating.Partial]: 1,
  [ConcordanceRating.Matches]: 2
};

const RATING_OUTCOME: Record<ConcordanceRating, IndicatorCaseOutcome> = {
  [ConcordanceRating.Matches]: IndicatorCaseOutcome.Matches,
  [ConcordanceRating.Partial]: IndicatorCaseOutcome.Partial,
  [ConcordanceRating.DoesNotMatch]: IndicatorCaseOutcome.DoesNotMatch
};

const fullName = (person: PersonName) => `${person.firstName} ${person.lastName}`;

const newestFirst = (left: { startsAt: Date }, right: { startsAt: Date }) =>
  right.startsAt.getTime() - left.startsAt.getTime();

const toCase = (
  row: Pick<IndicatorAppointmentRow, 'startsAt' | 'doctorId' | 'doctor' | 'patient'>,
  options: CaseListOptions,
  outcome: IndicatorCaseOutcome,
  value: number | null
): IndicatorCaseDto => ({
  startsAt: row.startsAt.toISOString(),
  doctorId: row.doctorId,
  doctorName: fullName(row.doctor),
  patientName: options.includePatient ? fullName(row.patient) : null,
  outcome,
  value,
  concordance: null
});

const concordanceCases = (evaluations: IndicatorEvaluationRow[], options: CaseListOptions) =>
  [...evaluations]
    .sort(
      (left, right) => RATING_ORDER[left.rating] - RATING_ORDER[right.rating] || newestFirst(left, right)
    )
    .map((evaluation) => ({
      ...toCase(evaluation, options, RATING_OUTCOME[evaluation.rating], null),
      concordance: options.includePatient
        ? {
            diagnosis: [evaluation.icd10Code, evaluation.icd10Description].filter(Boolean).join(' '),
            interpretation: evaluation.interpretation,
            comment: evaluation.comment
          }
        : null
    }));

const appointmentCases = (
  kind: IndicatorKind,
  rows: IndicatorAppointmentRow[],
  options: CaseListOptions
): IndicatorCaseDto[] => {
  const cases = (
    picked: IndicatorAppointmentRow[],
    toOutcome: (row: IndicatorAppointmentRow) => IndicatorCaseOutcome,
    toValue: (row: IndicatorAppointmentRow) => number | null = () => null
  ) => picked.map((row) => toCase(row, options, toOutcome(row), toValue(row)));

  switch (kind) {
    case IndicatorKind.TimeToComplete:
      return cases(
        rows.filter((row) => timeToCompleteMs(row) !== null),
        completionOutcome,
        (row) => toMinutes(timeToCompleteMs(row) ?? 0)
      );
    case IndicatorKind.ConsultationDuration:
      return cases(
        rows.filter((row) => attentionMs(row) !== null),
        (row) =>
          isCompleted(row)
            ? IndicatorCaseOutcome.WithPreConsultation
            : IndicatorCaseOutcome.WithoutPreConsultation,
        (row) => toMinutes(attentionMs(row) ?? 0)
      );
    case IndicatorKind.SummaryUsage:
      return cases(rows.filter(isSummaryUsageEligible), (row) =>
        openedBeforeSeal(row)
          ? IndicatorCaseOutcome.OpenedBeforeSeal
          : IndicatorCaseOutcome.NotOpenedBeforeSeal
      );
    case IndicatorKind.Urgencies:
      return cases(
        rows.filter((row) => row.isUrgent),
        urgencyOutcome
      );
    case IndicatorKind.AiCost:
      return cases(
        rows.filter((row) => row.aiCostMicroUsd > 0),
        completionOutcome,
        (row) => microUsdToUsd(row.aiCostMicroUsd)
      );
    case IndicatorKind.ConsentRejection:
      return cases(
        rows.filter((row) => row.aiConsentAccepted !== null),
        (row) =>
          row.aiConsentAccepted ? IndicatorCaseOutcome.Accepted : IndicatorCaseOutcome.Rejected
      );
    default:
      return cases(
        rows.filter((row) => isEnabled(row, options.at)),
        completionOutcome
      );
  }
};

export const listIndicatorCases = (
  kind: IndicatorKind,
  data: IndicatorData,
  options: CaseListOptions
): IndicatorCaseDto[] =>
  kind === IndicatorKind.Concordance
    ? concordanceCases(data.evaluations, options)
    : appointmentCases(kind, [...data.appointments].sort(newestFirst), options);
