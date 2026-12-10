import type { AttachedStudy, StudyAiAnalysisDto } from '@clinai/domain';

export interface StudyTabsProps {
  studies: StudyAiAnalysisDto[];

  selectedId: AttachedStudy['id'];

  onSelect: (attachedStudyId: AttachedStudy['id']) => void;
}
