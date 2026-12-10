import type { StudyType } from '@clinai/domain';

export interface StudyTypeOptionProps {
  type: StudyType;
  label: string;
  isSelected: boolean;
  onSelect: (type: StudyType) => void;
}
