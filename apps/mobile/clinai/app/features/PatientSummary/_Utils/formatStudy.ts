import type { AttachedStudyForPatientDto } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { STUDY_TYPE_LABELS } from '@mobile/features/PatientSummary/_Constants/studyTypeLabels';

const { summary } = getTranslations('summary');

const shortDate = (isoDate: string) => {
  const [, month, day] = isoDate.split('-');

  return `${day}/${month}`;
};

export const formatStudy = (study: AttachedStudyForPatientDto) =>
  replaceTranslation(summary.studyWithDate, [
    STUDY_TYPE_LABELS[study.type],
    shortDate(study.studyDate)
  ]);
