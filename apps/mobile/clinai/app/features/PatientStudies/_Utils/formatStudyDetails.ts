import type { AttachedStudyForPatientDto } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';
import { STUDY_FORMAT_LABELS } from '@mobile/features/PatientStudies/_Constants/studyFormatLabels';
import { formatFileSize } from '@mobile/features/PatientStudies/_Utils/formatFileSize';
import { formatIsoDate } from '@mobile/features/PatientStudies/_Utils/formatIsoDate';

const { studies } = getTranslations('studies');

export const formatStudyDetails = (study: AttachedStudyForPatientDto) =>
  replaceTranslation(studies.takenOn, [
    formatIsoDate(study.studyDate),
    STUDY_FORMAT_LABELS[study.mimeType],
    formatFileSize(study.sizeBytes)
  ]);
