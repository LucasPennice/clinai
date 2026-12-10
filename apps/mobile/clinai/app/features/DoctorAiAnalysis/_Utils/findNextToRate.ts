import type { AttachedStudy, StudyAiAnalysisDto } from '@clinai/domain';
import { canRate } from './canRate';

export const findNextToRate = (
  studies: StudyAiAnalysisDto[],
  currentId: AttachedStudy['id'] | null
) => studies.find((study) => study.attachedStudyId !== currentId && canRate(study)) ?? null;
