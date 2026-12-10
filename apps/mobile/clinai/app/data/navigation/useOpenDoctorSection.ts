import { useNavigation } from '@react-navigation/native';
import { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import { ROUTES } from '@mobile/routes';

const SECTION_ROUTES = {
  [WorkspaceSection.Agenda]: ROUTES.DoctorHome,
  [WorkspaceSection.Indicators]: ROUTES.DoctorIndicators
} as const;

export function useOpenDoctorSection() {
  const navigation = useNavigation();

  return (section: WorkspaceSection) =>
    navigation.navigate(ROUTES.Doctor, { screen: SECTION_ROUTES[section] }, { pop: true });
}
