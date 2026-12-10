import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';

const { summary } = getTranslations('summary');

export const getRemainingCorrectionsLabel = (remaining: number) =>
  remaining === 1
    ? summary.remainingCorrection
    : replaceTranslation(summary.remainingCorrections, [String(remaining)]);
