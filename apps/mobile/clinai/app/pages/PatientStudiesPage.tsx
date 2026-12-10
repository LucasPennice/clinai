import type { StaticScreenProps } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { PatientStudies } from '@mobile/features/PatientStudies/Public/PatientStudies';
import type { PreConsultationRouteParams } from '@mobile/routes';
import { ROUTES } from '@mobile/routes';

export function PatientStudiesPage(props: StaticScreenProps<PreConsultationRouteParams>) {
  const { preConsultationId } = props.route.params;
  const navigation = useNavigation(ROUTES.PatientStudies);

  return (
    <PatientStudies preConsultationId={preConsultationId} onDone={() => navigation.goBack()} />
  );
}
