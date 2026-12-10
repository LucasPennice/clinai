import { useOpenDoctorSection } from '@mobile/data/navigation/useOpenDoctorSection';
import type { StaticScreenProps } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { DoctorAppointment } from '@mobile/features/DoctorAppointment/Public/DoctorAppointment';
import type { AppointmentRouteParams } from '@mobile/routes';
import { ROUTES } from '@mobile/routes';

export function DoctorAppointmentPage(props: StaticScreenProps<AppointmentRouteParams>) {
  const { appointmentId } = props.route.params;
  const navigation = useNavigation(ROUTES.DoctorAppointment);
  const openSection = useOpenDoctorSection();

  return (
    <DoctorAppointment
      onSelectSection={openSection}
      appointmentId={appointmentId}
      onBack={() => navigation.goBack()}
      onRegisterDiagnosis={() => navigation.navigate(ROUTES.DoctorDiagnosis, { appointmentId })}
    />
  );
}
