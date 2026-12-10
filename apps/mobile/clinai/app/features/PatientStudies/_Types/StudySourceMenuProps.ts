import type { FileSource } from '@mobile/data/device/FileSource';

export interface StudySourceMenuProps {
  onPick: (source: FileSource) => void;
  onCancel: () => void;
}
