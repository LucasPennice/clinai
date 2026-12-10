import type { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';

export interface IndicatorsProps {
  onSelectSection: (section: WorkspaceSection) => void;
}
