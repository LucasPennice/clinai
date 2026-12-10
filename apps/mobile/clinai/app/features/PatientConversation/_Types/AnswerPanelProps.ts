import type { CurrentQuestionDto } from '@clinai/domain';
import type { AnswerDraft } from './AnswerDraft';

export interface AnswerPanelProps {
  question: CurrentQuestionDto | null;
  isPending: boolean;
  onAnswer: (draft: AnswerDraft) => void;
  onAttach: () => void;
}
