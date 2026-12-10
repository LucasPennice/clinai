import { StudyType } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';

const { studies } = getTranslations('studies');

export const STUDY_TYPE_OPTIONS: { type: StudyType; label: string }[] = [
  { type: StudyType.ChestXray, label: studies.types.chestXray },
  { type: StudyType.OtherXray, label: studies.types.otherXray },
  { type: StudyType.LabAnalysis, label: studies.types.labAnalysis },
  { type: StudyType.OtherReport, label: studies.types.otherReport }
];
