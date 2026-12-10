import { StudyFormat } from '@clinai/domain';

export const STUDY_FORMAT_LABELS: Record<StudyFormat, string> = {
  [StudyFormat.Jpg]: 'JPG',
  [StudyFormat.Png]: 'PNG',
  [StudyFormat.Pdf]: 'PDF'
};
