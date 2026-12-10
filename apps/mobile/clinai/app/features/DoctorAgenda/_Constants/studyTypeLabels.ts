import { StudyType } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { doctorAgenda } = getTranslations('doctorAgenda');

export const STUDY_TYPE_LABELS: Record<StudyType, string> = {
  [StudyType.ChestXray]: doctorAgenda.studyTypes.chestXray,
  [StudyType.OtherXray]: doctorAgenda.studyTypes.otherXray,
  [StudyType.LabAnalysis]: doctorAgenda.studyTypes.labAnalysis,
  [StudyType.OtherReport]: doctorAgenda.studyTypes.otherReport
};
