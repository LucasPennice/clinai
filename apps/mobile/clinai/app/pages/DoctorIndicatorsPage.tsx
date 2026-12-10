import { useOpenDoctorSection } from '@mobile/data/navigation/useOpenDoctorSection';
import { Indicators } from '@mobile/features/Indicators/Public/Indicators';

export function DoctorIndicatorsPage() {
  const openSection = useOpenDoctorSection();

  return <Indicators onSelectSection={openSection} />;
}
