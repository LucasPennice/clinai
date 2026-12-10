import { StudyType } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { summary } = getTranslations('summary');

export const STUDY_TYPE_LABELS: Record<StudyType, string> = {
  [StudyType.ChestXray]: summary.studyTypes.chestXray,
  [StudyType.OtherXray]: summary.studyTypes.otherXray,
  [StudyType.LabAnalysis]: summary.studyTypes.labAnalysis,
  [StudyType.OtherReport]: summary.studyTypes.otherReport
};
