import type { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import type { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';

export interface ViewerToolButtonProps {
  testID: DoctorAppointmentTestId;

  icon: IconName;

  label: string;

  disabled?: boolean;

  onPress: () => void;
}
