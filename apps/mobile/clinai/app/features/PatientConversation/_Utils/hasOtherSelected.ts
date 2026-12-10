import type { QuestionNodeOptionDto } from '@clinai/domain';

export const hasOtherSelected = (selectedIds: string[], options: QuestionNodeOptionDto[]) =>
  options.some((option) => option.isOther && selectedIds.includes(option.id));
