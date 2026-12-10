import type { StudyAiAnalysisDto } from '@clinai/domain';
import type { StoredStudyAnalysis } from '../types.ts';

export const toStudyAiAnalysisDto = (stored: StoredStudyAnalysis): StudyAiAnalysisDto => ({
  attachedStudyId: stored.attachedStudyId,
  type: stored.type,
  studyDate: stored.studyDate,
  interpretation: {
    status: stored.interpretationStatus,
    model: stored.model,
    modelVersion: stored.modelVersion,
    interpretation: stored.interpretation
  },
  comparison: stored.comparisonStatus
    ? { status: stored.comparisonStatus, content: stored.comparisonContent }
    : null,
  evaluation:
    stored.rating && stored.evaluatedAt
      ? {
          rating: stored.rating,
          comment: stored.comment,
          evaluatedAt: stored.evaluatedAt.toISOString()
        }
      : null
});
