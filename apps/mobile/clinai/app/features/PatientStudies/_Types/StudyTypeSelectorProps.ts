import type { StudyType } from '@clinai/domain';

export interface StudyTypeSelectorProps {
  value: StudyType;
  onChange: (type: StudyType) => void;
}
