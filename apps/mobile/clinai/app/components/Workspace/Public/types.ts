import type { ReactNode } from 'react';
import type { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';

export interface WorkspaceProps {
  testID: string;

  section: WorkspaceSection;

  onSelectSection: (section: WorkspaceSection) => void;

  children: ReactNode;
}
