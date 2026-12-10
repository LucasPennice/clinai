import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatClinicTime } from '@mobile/data/utils/formatClinicTime';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { toClinicIsoDate } from '@mobile/data/utils/toClinicIsoDate';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');

export const formatEvaluatedAt = (evaluatedAt: string) =>
  replaceTranslation(doctorAiAnalysis.rating.recorded, [
    formatIsoDate(toClinicIsoDate(new Date(evaluatedAt))),
    formatClinicTime(evaluatedAt)
  ]);
