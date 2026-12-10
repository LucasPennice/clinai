import { StudyType } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { studies } = getTranslations('studies');

export const STUDY_TYPE_LABELS: Record<StudyType, string> = {
  [StudyType.ChestXray]: studies.types.chestXray,
  [StudyType.OtherXray]: studies.types.otherXray,
  [StudyType.LabAnalysis]: studies.types.labAnalysis,
  [StudyType.OtherReport]: studies.types.otherReport
};
