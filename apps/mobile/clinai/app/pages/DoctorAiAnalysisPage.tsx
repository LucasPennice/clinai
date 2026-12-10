import type { StaticScreenProps } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { DoctorAiAnalysis } from '@mobile/features/DoctorAiAnalysis/Public/DoctorAiAnalysis';
import type { AppointmentRouteParams } from '@mobile/routes';
import { ROUTES } from '@mobile/routes';

export function DoctorAiAnalysisPage(props: StaticScreenProps<AppointmentRouteParams>) {
  const { appointmentId } = props.route.params;
  const navigation = useNavigation(ROUTES.DoctorAiAnalysis);

  return (
    <DoctorAiAnalysis
      appointmentId={appointmentId}
      onBack={() => navigation.goBack()}
      onDone={() => navigation.navigate(ROUTES.DoctorHome, undefined, { pop: true })}
    />
  );
}
