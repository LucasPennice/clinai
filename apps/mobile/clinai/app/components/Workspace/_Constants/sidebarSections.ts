import { getTranslations } from '@clinai/i18n';
import type { SidebarSection } from '@mobile/components/Workspace/_Types/SidebarSection';
import { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import { WorkspaceTestId } from './workspaceTestIds';

const { workspaceSidebar } = getTranslations('workspaceSidebar');

export const SIDEBAR_SECTIONS: Record<WorkspaceSection, SidebarSection> = {
  [WorkspaceSection.Agenda]: {
    section: WorkspaceSection.Agenda,
    label: workspaceSidebar.agenda,
    testID: WorkspaceTestId.Agenda
  },
  [WorkspaceSection.Indicators]: {
    section: WorkspaceSection.Indicators,
    label: workspaceSidebar.indicators,
    testID: WorkspaceTestId.Indicators
  }
};
