import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { formatClinicTime } from '@mobile/data/utils/formatClinicTime';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');

export const formatDiagnosisMeta = (startsAt: string, specialty: string) =>
  specialty
    ? replaceTranslation(doctorDiagnosis.meta, [formatClinicTime(startsAt), specialty])
    : replaceTranslation(doctorDiagnosis.metaWithoutSpecialty, [formatClinicTime(startsAt)]);
