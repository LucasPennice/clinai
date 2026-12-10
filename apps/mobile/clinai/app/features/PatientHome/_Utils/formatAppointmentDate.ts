import {
  APPOINTMENT_LOCALE,
  APPOINTMENT_TIME_ZONE
} from '@mobile/features/PatientHome/_Constants/appointmentDateFormat';
import { capitalize } from './capitalize';

const weekdayFormat = new Intl.DateTimeFormat(APPOINTMENT_LOCALE, {
  timeZone: APPOINTMENT_TIME_ZONE,
  weekday: 'long'
});

const dayFormat = new Intl.DateTimeFormat(APPOINTMENT_LOCALE, {
  timeZone: APPOINTMENT_TIME_ZONE,
  day: '2-digit',
  month: '2-digit'
});

export const formatAppointmentDate = (startsAt: string) => {
  const date = new Date(startsAt);

  return `${capitalize(weekdayFormat.format(date))} ${dayFormat.format(date)}`;
};
