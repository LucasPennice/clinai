import type { AnamnesisProgressDto } from '@clinai/domain';

export const getProgressStep = (progress: AnamnesisProgressDto, isFinished: boolean) => {
  const total = Math.max(progress.total, 1);
  const current = isFinished ? total : Math.min(progress.answered + 1, total);

  return { current, total, ratio: Math.min(progress.answered / total, 1) };
};
