import type { Doctor } from './doctor.ts';
import type { UrgencySource } from './preConsultation.ts';
import type { Specialty } from './specialty.ts';

export enum IndicatorPeriod {
  ThisMonth = 'this_month',
  PreviousMonth = 'previous_month',
  LastThreeMonths = 'last_3_months',
  Range = 'range'
}

export enum IndicatorKind {
  Completion = 'completion',
  TimeToComplete = 'time_to_complete',
  ConsultationDuration = 'consultation_duration',
  Concordance = 'concordance',
  SummaryUsage = 'summary_usage',
  Urgencies = 'urgencies',
  AiCost = 'ai_cost',
  ConsentRejection = 'consent_rejection'
}

export enum IndicatorCaseOutcome {
  Completed = 'completed',
  CompletedWithoutSummary = 'completed_without_summary',
  InProgress = 'in_progress',
  NotStarted = 'not_started',
  Rejected = 'rejected',
  Accepted = 'accepted',
  WithPreConsultation = 'with_pre_consultation',
  WithoutPreConsultation = 'without_pre_consultation',
  Matches = 'matches',
  Partial = 'partial',
  DoesNotMatch = 'does_not_match',
  OpenedBeforeSeal = 'opened_before_seal',
  NotOpenedBeforeSeal = 'not_opened_before_seal',
  UrgentByTree = 'urgent_by_tree',
  UrgentByAi = 'urgent_by_ai'
}

export interface IndicatorRatioDto {
  count: number;

  total: number;

  percentage: number | null;
}

export interface IndicatorAverageDto {
  averageMinutes: number | null;

  count: number;
}

export interface ConcordanceIndicatorDto {
  matches: number;

  partial: number;

  doesNotMatch: number;

  total: number;

  doesNotMatchPercentage: number | null;

  isLow: boolean;
}

export interface UrgencyCountDto {
  specialtyName: Specialty['name'];

  source: UrgencySource;

  count: number;
}

export interface AiCostIndicatorDto {
  totalUsd: number;

  completed: number;

  perCompletedUsd: number | null;
}

export interface IndicatorFilterOptionDto {
  id: string;

  name: string;
}

export interface IndicatorsDto {
  period: { from: string; to: string };

  isSampleData: boolean;

  filterOptions: {
    doctors: IndicatorFilterOptionDto[];
    specialties: IndicatorFilterOptionDto[];
  } | null;

  completion: IndicatorRatioDto;

  timeToComplete: IndicatorAverageDto;

  consultationDuration: {
    withPreConsultation: IndicatorAverageDto;
    withoutPreConsultation: IndicatorAverageDto;
  };

  concordance: ConcordanceIndicatorDto;

  summaryUsage: IndicatorRatioDto;

  urgencies: { total: number; bySpecialtyAndSource: UrgencyCountDto[] };

  aiCost: AiCostIndicatorDto;

  consentRejection: IndicatorRatioDto;
}

export interface ConcordanceCaseDetailDto {
  diagnosis: string;

  interpretation: string | null;

  comment: string | null;
}

export interface IndicatorCaseDto {
  startsAt: string;

  doctorId: Doctor['id'];

  doctorName: string;

  patientName: string | null;

  outcome: IndicatorCaseOutcome;

  value: number | null;

  concordance: ConcordanceCaseDetailDto | null;
}

export interface IndicatorCasesDto {
  indicator: IndicatorKind;

  cases: IndicatorCaseDto[];
}
