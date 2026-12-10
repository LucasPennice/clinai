import { useOpenDoctorSection } from '@mobile/data/navigation/useOpenDoctorSection';
import { useState } from 'react';
import type { StaticScreenProps } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import { useLeaveGuard } from '@mobile/data/navigation/useLeaveGuard';
import { DoctorDiagnosis } from '@mobile/features/DoctorDiagnosis/Public/DoctorDiagnosis';
import type { AppointmentRouteParams } from '@mobile/routes';
import { ROUTES } from '@mobile/routes';

export function DoctorDiagnosisPage(props: StaticScreenProps<AppointmentRouteParams>) {
  const { appointmentId } = props.route.params;
  const navigation = useNavigation(ROUTES.DoctorDiagnosis);
  const openSection = useOpenDoctorSection();
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const leaveGuard = useLeaveGuard(hasUnsavedChanges);

  return (
    <DoctorDiagnosis
      onSelectSection={openSection}
      appointmentId={appointmentId}
      onBack={() => navigation.goBack()}
      leaveGuard={{
        isAskingToLeave: leaveGuard.isAsking,
        onUnsavedChangesChange: setHasUnsavedChanges,
        onStay: leaveGuard.stay,
        onLeave: leaveGuard.leave
      }}
      onViewAiAnalysis={() => navigation.navigate(ROUTES.DoctorAiAnalysis, { appointmentId })}
      onDone={() => navigation.navigate(ROUTES.DoctorHome, undefined, { pop: true })}
    />
  );
}
