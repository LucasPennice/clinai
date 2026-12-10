import type { CurrentQuestionDto } from '@clinai/domain';
import type { AnswerDraft } from './AnswerDraft';

export interface UseAnswerComposerParams {
  question: CurrentQuestionDto | null;
  onAnswer: (draft: AnswerDraft) => void;
}
