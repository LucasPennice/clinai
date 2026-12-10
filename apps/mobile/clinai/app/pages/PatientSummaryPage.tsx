import type { StaticScreenProps } from '@react-navigation/native';
import { StackActions, useNavigation } from '@react-navigation/native';
import { PatientSummary } from '@mobile/features/PatientSummary/Public/PatientSummary';
import type { PreConsultationRouteParams } from '@mobile/routes';
import { ROUTES } from '@mobile/routes';

export function PatientSummaryPage(props: StaticScreenProps<PreConsultationRouteParams>) {
  const { preConsultationId } = props.route.params;
  const navigation = useNavigation(ROUTES.PatientSummary);
  const goHome = () => navigation.dispatch(StackActions.popTo(ROUTES.PatientHome));

  return (
    <PatientSummary
      preConsultationId={preConsultationId}
      onBack={goHome}
      onChangeStudies={() => navigation.navigate(ROUTES.PatientStudies, { preConsultationId })}
      onConfirmed={goHome}
    />
  );
}
