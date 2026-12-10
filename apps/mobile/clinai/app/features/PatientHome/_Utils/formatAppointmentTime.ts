import {
  APPOINTMENT_LOCALE,
  APPOINTMENT_TIME_ZONE
} from '@mobile/features/PatientHome/_Constants/appointmentDateFormat';

const timeFormat = new Intl.DateTimeFormat(APPOINTMENT_LOCALE, {
  timeZone: APPOINTMENT_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

export const formatAppointmentTime = (startsAt: string) => timeFormat.format(new Date(startsAt));
