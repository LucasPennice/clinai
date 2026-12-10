import type { Icd10Code } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');

export const formatCodeOption = (code: Icd10Code) =>
  replaceTranslation(doctorDiagnosis.code.option, [code.code, code.description]);
