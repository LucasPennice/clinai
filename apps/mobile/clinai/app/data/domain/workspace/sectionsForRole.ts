import { UserRole } from '@clinai/domain';
import { WorkspaceSection } from './WorkspaceSection';

const SECTIONS_BY_ROLE: Record<UserRole, WorkspaceSection[]> = {
  [UserRole.Doctor]: [WorkspaceSection.Agenda, WorkspaceSection.Indicators],
  [UserRole.Admin]: [WorkspaceSection.Indicators],
  [UserRole.Patient]: []
};

export const sectionsForRole = (role: UserRole) => SECTIONS_BY_ROLE[role];
