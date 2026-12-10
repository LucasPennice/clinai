import { useOpenDoctorSection } from '@mobile/data/navigation/useOpenDoctorSection';
import { useNavigation } from '@react-navigation/native';
import { DoctorAgenda } from '@mobile/features/DoctorAgenda/Public/DoctorAgenda';
import { ROUTES } from '@mobile/routes';

export function DoctorHomePage() {
  const navigation = useNavigation(ROUTES.DoctorHome);
  const openSection = useOpenDoctorSection();

  return (
    <DoctorAgenda
      onSelectSection={openSection}
      onOpenAppointment={(appointmentId) =>
        navigation.navigate(ROUTES.DoctorAppointment, { appointmentId })
      }
    />
  );
}
