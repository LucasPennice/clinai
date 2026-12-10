import { useNavigation } from '@react-navigation/native';
import { DoctorAgenda } from '@mobile/features/DoctorAgenda/Public/DoctorAgenda';
import { ROUTES } from '@mobile/routes';

export function DoctorHomePage() {
  const navigation = useNavigation(ROUTES.DoctorHome);

  return (
    <DoctorAgenda
      onOpenAppointment={(appointmentId) =>
        navigation.navigate(ROUTES.DoctorAppointment, { appointmentId })
      }
    />
  );
}
