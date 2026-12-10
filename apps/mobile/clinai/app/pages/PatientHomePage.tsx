import { useNavigation } from '@react-navigation/native';
import { PatientHome } from '@mobile/features/PatientHome/Public/PatientHome';
import { ROUTES } from '@mobile/routes';

export function PatientHomePage() {
  const navigation = useNavigation(ROUTES.PatientHome);

  const openConsent = (preConsultationId: string) =>
    navigation.navigate(ROUTES.PatientConsent, { preConsultationId });

  const openConversation = (preConsultationId: string) =>
    navigation.navigate(ROUTES.PatientConversation, { preConsultationId });

  const openStudies = (preConsultationId: string) =>
    navigation.navigate(ROUTES.PatientStudies, { preConsultationId });

  return (
    <PatientHome
      onStartPreConsultation={openConsent}
      onContinuePreConsultation={openConversation}
      onOpenStudies={openStudies}
    />
  );
}
