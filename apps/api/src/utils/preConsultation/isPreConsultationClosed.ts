import { AppointmentStatus } from '@clinai/domain';

export const isPreConsultationClosed = (props: {
  appointmentStatus: AppointmentStatus;
  startsAt: Date;
  at: Date;
}) =>
  props.appointmentStatus !== AppointmentStatus.Scheduled ||
  props.startsAt.getTime() <= props.at.getTime();
