import type { QuestionNodeOptionDto } from '@clinai/domain';

export const toggleOptionSelection = (
  selectedIds: string[],
  option: QuestionNodeOptionDto,
  options: QuestionNodeOptionDto[]
) => {
  if (selectedIds.includes(option.id)) return selectedIds.filter((id) => id !== option.id);

  if (option.isExclusive) return [option.id];

  const exclusiveIds = new Set(
    options.filter((candidate) => candidate.isExclusive).map(({ id }) => id)
  );

  return [...selectedIds.filter((id) => !exclusiveIds.has(id)), option.id];
};
