import type { StaticScreenProps } from '@react-navigation/native';
import { StackActions, useNavigation } from '@react-navigation/native';
import { PatientConversation } from '@mobile/features/PatientConversation/Public/PatientConversation';
import type { PreConsultationRouteParams } from '@mobile/routes';
import { ROUTES } from '@mobile/routes';

export function PatientConversationPage(props: StaticScreenProps<PreConsultationRouteParams>) {
  const { preConsultationId } = props.route.params;
  const navigation = useNavigation(ROUTES.PatientConversation);

  return (
    <PatientConversation
      preConsultationId={preConsultationId}
      onBack={() => navigation.dispatch(StackActions.popTo(ROUTES.PatientHome))}
      onOpenStudies={() => navigation.navigate(ROUTES.PatientStudies, { preConsultationId })}
      onOpenSummary={() => navigation.navigate(ROUTES.PatientSummary, { preConsultationId })}
    />
  );
}
