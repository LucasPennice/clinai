import { ConcordanceRating, Sex } from '@clinai/domain';

export const DEFAULT_SAMPLE_HISTORY_SEED = 20260;

export const SAMPLE_HISTORY_FIRST_DAY_AGO = 3;

export const SAMPLE_HISTORY_LAST_DAY_AGO = 83;

export const SAMPLE_HISTORY_DAY_STEP = 2;

export const SAMPLE_HISTORY_SLOT_HOURS = [12, 13, 14, 15];

export const SAMPLE_PATIENTS = [
  { index: 20, firstName: 'Abril', sex: Sex.Female },
  { index: 21, firstName: 'Bautista', sex: Sex.Male },
  { index: 22, firstName: 'Camila', sex: Sex.Female },
  { index: 23, firstName: 'Dante', sex: Sex.Male },
  { index: 24, firstName: 'Elena', sex: Sex.Female },
  { index: 25, firstName: 'Facundo', sex: Sex.Male },
  { index: 26, firstName: 'Guadalupe', sex: Sex.Female },
  { index: 27, firstName: 'Hernán', sex: Sex.Male },
  { index: 28, firstName: 'Inés', sex: Sex.Female },
  { index: 29, firstName: 'Joaquín', sex: Sex.Male },
  { index: 30, firstName: 'Lucía', sex: Sex.Female },
  { index: 31, firstName: 'Mateo', sex: Sex.Male },
  { index: 32, firstName: 'Nora', sex: Sex.Female },
  { index: 33, firstName: 'Octavio', sex: Sex.Male },
  { index: 34, firstName: 'Paula', sex: Sex.Female },
  { index: 35, firstName: 'Ramiro', sex: Sex.Male },
  { index: 36, firstName: 'Sofía', sex: Sex.Female },
  { index: 37, firstName: 'Tomás', sex: Sex.Male },
  { index: 38, firstName: 'Valentina', sex: Sex.Female },
  { index: 39, firstName: 'Ulises', sex: Sex.Male }
];

export const SAMPLE_DIAGNOSIS_CODES = ['J18.9', 'J20.9', 'J06.9', 'J02.9', 'I10', 'J11.1'];

export const SAMPLE_RATING_WEIGHTS: Record<string, [ConcordanceRating, number][]> = {
  'prof-01': [
    [ConcordanceRating.Matches, 0.55],
    [ConcordanceRating.Partial, 0.25],
    [ConcordanceRating.DoesNotMatch, 0.2]
  ],
  'prof-02': [
    [ConcordanceRating.Matches, 0.45],
    [ConcordanceRating.Partial, 0.25],
    [ConcordanceRating.DoesNotMatch, 0.3]
  ]
};

export const SAMPLE_EVALUATION_COMMENTS = [
  'La IA no vio el derrame que se ve en la placa lateral.',
  'Describe una consolidación que no está; probable superposición de partes blandas.',
  'Coincide en el foco, pero agrega un engrosamiento que no considero relevante.',
  'Sugiere cardiomegalia; la silueta está dentro de lo normal.'
];

export enum SampleOutcome {
  Cancelled = 'cancelled',
  NotStarted = 'not_started',
  Rejected = 'rejected',
  Abandoned = 'abandoned',
  CompletedWithoutSummary = 'completed_without_summary',
  Completed = 'completed'
}

export const SAMPLE_OUTCOME_THRESHOLDS: [SampleOutcome, number][] = [
  [SampleOutcome.Cancelled, 0.05],
  [SampleOutcome.NotStarted, 0.15],
  [SampleOutcome.Rejected, 0.22],
  [SampleOutcome.Abandoned, 0.3],
  [SampleOutcome.CompletedWithoutSummary, 0.38],
  [SampleOutcome.Completed, 1]
];
