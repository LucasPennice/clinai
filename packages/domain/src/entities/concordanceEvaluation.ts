import type { AiImageInterpretation } from './aiImageInterpretation.ts';
import type { Diagnosis } from './diagnosis.ts';

export enum ConcordanceRating {
  Matches = 'matches',
  Partial = 'partial',
  DoesNotMatch = 'does_not_match'
}

export interface ConcordanceEvaluation {
  id: string;

  diagnosisId: Diagnosis['id'];

  aiImageInterpretationId: AiImageInterpretation['id'];

  rating: ConcordanceRating;

  comment: string | null;

  createdAt: string;
}
