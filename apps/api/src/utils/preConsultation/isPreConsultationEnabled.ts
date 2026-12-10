import { PRE_CONSULTATION_ENABLED_WINDOW_HOURS } from '@clinai/config';
import { AppointmentStatus } from '@clinai/domain';

const MS_PER_HOUR = 3_600_000;

export const isPreConsultationEnabled = (props: {
  appointmentStatus: AppointmentStatus;
  startsAt: Date;
  at: Date;
}) => {
  const msUntilStart = props.startsAt.getTime() - props.at.getTime();

  return (
    props.appointmentStatus === AppointmentStatus.Scheduled &&
    msUntilStart > 0 &&
    msUntilStart <= PRE_CONSULTATION_ENABLED_WINDOW_HOURS * MS_PER_HOUR
  );
};
