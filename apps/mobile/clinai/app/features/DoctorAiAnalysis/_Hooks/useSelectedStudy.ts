import { useState } from 'react';
import type { AttachedStudy, StudyAiAnalysisDto } from '@clinai/domain';
import { findNextToRate } from '@mobile/features/DoctorAiAnalysis/_Utils/findNextToRate';

export function useSelectedStudy(studies: StudyAiAnalysisDto[]) {
  const [chosenId, setChosenId] = useState<AttachedStudy['id'] | null>(null);
  const selected =
    studies.find((study) => study.attachedStudyId === chosenId) ??
    findNextToRate(studies, null) ??
    studies[0] ??
    null;

  return { selected, select: setChosenId };
}
