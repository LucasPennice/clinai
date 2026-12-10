import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatClinicTime } from '@mobile/data/utils/formatClinicTime';
import { formatIsoDate } from '@mobile/data/utils/formatIsoDate';
import { toClinicIsoDate } from '@mobile/data/utils/toClinicIsoDate';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');

export const formatSealedStamp = (sealedAt: string) =>
  replaceTranslation(doctorDiagnosis.sealed.stamp, [
    formatIsoDate(toClinicIsoDate(new Date(sealedAt))),
    formatClinicTime(sealedAt)
  ]);
