import type { StudyType } from '@clinai/domain';
import { STUDY_TYPE_OPTIONS } from '@mobile/features/PatientStudies/_Constants/studyTypeOptions';

export const STUDY_TYPE_LABELS = Object.fromEntries(
  STUDY_TYPE_OPTIONS.map(({ type, label }) => [type, label])
) as Record<StudyType, string>;
