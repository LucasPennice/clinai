import type { AiImageInterpretation } from './aiImageInterpretation.ts';
import type { StudyType } from './attachedStudy.ts';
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

export interface ConcordanceEvaluationDto {
  rating: ConcordanceEvaluation['rating'];

  comment: ConcordanceEvaluation['comment'];

  evaluatedAt: ConcordanceEvaluation['createdAt'];
}

export interface LowConcordanceNoticeDto {
  studyType: StudyType;

  doesNotMatchPercentage: number;

  evaluationCount: number;

  periodFrom: string;

  periodTo: string;
}
