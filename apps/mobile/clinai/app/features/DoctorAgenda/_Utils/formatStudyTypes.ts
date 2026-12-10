import type { StudyType } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { STUDY_TYPE_LABELS } from '@mobile/features/DoctorAgenda/_Constants/studyTypeLabels';

const { doctorAgenda } = getTranslations('doctorAgenda');

export const formatStudyTypes = (studyTypes: StudyType[]) =>
  studyTypes.length === 0
    ? doctorAgenda.noStudies
    : [...new Set(studyTypes)].map((type) => STUDY_TYPE_LABELS[type]).join(', ');
