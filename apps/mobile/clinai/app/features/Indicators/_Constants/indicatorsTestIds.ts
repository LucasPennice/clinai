export enum IndicatorsTestId {
  Screen = 'indicators-screen',
  Title = 'indicators-title',
  Scope = 'indicators-scope',
  SampleData = 'indicators-sample-data',
  Export = 'indicators-export',
  ExportError = 'indicators-export-error',
  Loading = 'indicators-loading',
  Error = 'indicators-error',
  RangeFrom = 'indicators-range-from',
  RangeTo = 'indicators-range-to',
  LowConcordance = 'indicators-low-concordance',
  DurationChart = 'indicators-duration-chart',
  ConcordanceChart = 'indicators-concordance-chart',
  UrgenciesChart = 'indicators-urgencies-chart',
  CasesTitle = 'indicator-cases-title',
  CasesBack = 'indicator-cases-back',
  CaseRow = 'indicator-case-row',
  CasePatient = 'indicator-case-patient',
  CasesEmpty = 'indicator-cases-empty'
}

export const indicatorCardTestId = (kind: string) => `indicator-card-${kind}`;

export const indicatorValueTestId = (kind: string) => `indicator-value-${kind}`;
