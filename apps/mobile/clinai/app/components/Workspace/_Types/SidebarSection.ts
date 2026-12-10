import type { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import type { WorkspaceTestId } from '@mobile/components/Workspace/_Constants/workspaceTestIds';

export interface SidebarSection {
  section: WorkspaceSection;

  label: string;

  testID: WorkspaceTestId;
}
