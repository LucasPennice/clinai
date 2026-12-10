import type { ConcordanceEvaluationDto } from '@clinai/domain';

export interface RecordedEvaluationProps {
  evaluation: ConcordanceEvaluationDto;

  onDone: () => void;
}
