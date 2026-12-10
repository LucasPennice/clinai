import { type IndicatorCaseDto, IndicatorKind, type IndicatorsDto } from '@clinai/domain';

const CSV_LINE_BREAK = '\r\n';

const escapeCell = (value: string | number | boolean | null) => {
  const text = value === null ? '' : String(value);

  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const toLine = (cells: (string | number | boolean | null)[]) => cells.map(escapeCell).join(',');

const summaryLines = (indicators: IndicatorsDto) => [
  toLine(['indicator', 'metric', 'value']),
  toLine(['period', 'from', indicators.period.from]),
  toLine(['period', 'to', indicators.period.to]),
  toLine(['period', 'sample_data', indicators.isSampleData]),
  toLine([IndicatorKind.Completion, 'completed', indicators.completion.count]),
  toLine([IndicatorKind.Completion, 'enabled', indicators.completion.total]),
  toLine([IndicatorKind.Completion, 'percentage', indicators.completion.percentage]),
  toLine([
    IndicatorKind.TimeToComplete,
    'average_minutes',
    indicators.timeToComplete.averageMinutes
  ]),
  toLine([
    IndicatorKind.ConsultationDuration,
    'with_pre_consultation_minutes',
    indicators.consultationDuration.withPreConsultation.averageMinutes
  ]),
  toLine([
    IndicatorKind.ConsultationDuration,
    'without_pre_consultation_minutes',
    indicators.consultationDuration.withoutPreConsultation.averageMinutes
  ]),
  toLine([IndicatorKind.Concordance, 'matches', indicators.concordance.matches]),
  toLine([IndicatorKind.Concordance, 'partial', indicators.concordance.partial]),
  toLine([IndicatorKind.Concordance, 'does_not_match', indicators.concordance.doesNotMatch]),
  toLine([IndicatorKind.Concordance, 'is_low', indicators.concordance.isLow]),
  toLine([IndicatorKind.SummaryUsage, 'opened_before_seal', indicators.summaryUsage.count]),
  toLine([IndicatorKind.SummaryUsage, 'eligible', indicators.summaryUsage.total]),
  toLine([IndicatorKind.SummaryUsage, 'percentage', indicators.summaryUsage.percentage]),
  ...indicators.urgencies.bySpecialtyAndSource.map((urgency) =>
    toLine([IndicatorKind.Urgencies, `${urgency.specialtyName} ${urgency.source}`, urgency.count])
  ),
  toLine([IndicatorKind.AiCost, 'total_usd', indicators.aiCost.totalUsd]),
  toLine([IndicatorKind.AiCost, 'per_completed_usd', indicators.aiCost.perCompletedUsd]),
  toLine([IndicatorKind.ConsentRejection, 'rejected', indicators.consentRejection.count]),
  toLine([IndicatorKind.ConsentRejection, 'decided', indicators.consentRejection.total]),
  toLine([IndicatorKind.ConsentRejection, 'percentage', indicators.consentRejection.percentage])
];

const caseLines = (casesByKind: [IndicatorKind, IndicatorCaseDto[]][], includePatient: boolean) => [
  toLine([
    'indicator',
    'starts_at',
    'doctor',
    ...(includePatient ? ['patient', 'comment'] : []),
    'outcome',
    'value'
  ]),
  ...casesByKind.flatMap(([kind, cases]) =>
    cases.map((item) =>
      toLine([
        kind,
        item.startsAt,
        item.doctorName,
        ...(includePatient ? [item.patientName, item.concordance?.comment ?? null] : []),
        item.outcome,
        item.value
      ])
    )
  )
];

export const toIndicatorsCsv = (
  indicators: IndicatorsDto,
  casesByKind: [IndicatorKind, IndicatorCaseDto[]][],
  includePatient: boolean
) =>
  [...summaryLines(indicators), '', ...caseLines(casesByKind, includePatient)].join(
    CSV_LINE_BREAK
  ) + CSV_LINE_BREAK;
