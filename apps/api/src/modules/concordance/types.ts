import type {
  AiImageInterpretation,
  AttachedStudy,
  ConcordanceEvaluation,
  ConcordanceRating,
  Diagnosis,
  DoctorAiComparisonContent,
  DoctorAiComparisonStatus
} from '@clinai/domain';

export interface StoredStudyAnalysis {
  attachedStudyId: AttachedStudy['id'];
  type: AttachedStudy['type'];
  studyDate: AttachedStudy['studyDate'];
  interpretationStatus: AiImageInterpretation['status'];
  model: AiImageInterpretation['model'];
  modelVersion: AiImageInterpretation['modelVersion'];
  interpretation: AiImageInterpretation['interpretation'];
  comparisonStatus: DoctorAiComparisonStatus | null;
  comparisonContent: DoctorAiComparisonContent | null;
  rating: ConcordanceRating | null;
  comment: ConcordanceEvaluation['comment'];
  evaluatedAt: Date | null;
}

export interface EvaluableInterpretation {
  id: AiImageInterpretation['id'];
  studyType: AttachedStudy['type'];
  status: AiImageInterpretation['status'];
}

export interface NewConcordanceEvaluation {
  diagnosisId: Diagnosis['id'];
  aiImageInterpretationId: AiImageInterpretation['id'];
  rating: ConcordanceRating;
  comment: ConcordanceEvaluation['comment'];
}

export interface RecentEvaluationCounts {
  total: number;
  doesNotMatch: number;
}
