import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatClinicTime } from '@mobile/data/utils/formatClinicTime';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { toClinicIsoDate } from '@mobile/data/utils/toClinicIsoDate';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');

export const formatAnalysisMeta = (patientName: string, sealedAt: string) =>
  replaceTranslation(doctorAiAnalysis.meta, [
    patientName,
    formatIsoDate(toClinicIsoDate(new Date(sealedAt))),
    formatClinicTime(sealedAt)
  ]);
