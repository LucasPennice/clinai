import type { StaticScreenProps } from '@react-navigation/native';
import { StackActions, useNavigation } from '@react-navigation/native';
import { PatientConsent } from '@mobile/features/PatientConsent/Public/PatientConsent';
import type { PreConsultationRouteParams } from '@mobile/routes';
import { ROUTES } from '@mobile/routes';

export function PatientConsentPage(props: StaticScreenProps<PreConsultationRouteParams>) {
  const { preConsultationId } = props.route.params;
  const navigation = useNavigation(ROUTES.PatientConsent);

  const openConversation = (acceptedId: string) =>
    navigation.dispatch(
      StackActions.replace(ROUTES.PatientConversation, { preConsultationId: acceptedId })
    );

  const backHome = () => navigation.dispatch(StackActions.popTo(ROUTES.PatientHome));

  return (
    <PatientConsent
      preConsultationId={preConsultationId}
      onAccepted={openConversation}
      onRejected={backHome}
      onBack={backHome}
    />
  );
}
