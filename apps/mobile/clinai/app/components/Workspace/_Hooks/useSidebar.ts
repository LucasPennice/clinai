import { UserRole } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { SIDEBAR_SECTIONS } from '@mobile/components/Workspace/_Constants/sidebarSections';
import { useCurrentUserQuery } from '@mobile/data/api/auth/useCurrentUserQuery';
import type { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import { sectionsForRole } from '@mobile/data/domain/workspace/sectionsForRole';

const { workspaceSidebar } = getTranslations('workspaceSidebar');

export function useSidebar(onSelectSection: (section: WorkspaceSection) => void) {
  const { currentUser } = useCurrentUserQuery();

  return {
    sections: (currentUser ? sectionsForRole(currentUser.role) : []).map((section) => ({
      ...SIDEBAR_SECTIONS[section],
      open: () => onSelectSection(section)
    })),
    userName: currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : '',
    userDetail:
      currentUser?.role === UserRole.Admin
        ? workspaceSidebar.adminRole
        : (currentUser?.specialtyNames.join(', ') ?? '')
  };
}
