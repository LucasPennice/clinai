import { CLINIC_TIME_ZONE } from '@clinai/config';
import { AGENDA_LOCALE } from '@mobile/features/DoctorAgenda/_Constants/agendaFormat';

const timeFormat = new Intl.DateTimeFormat(AGENDA_LOCALE, {
  timeZone: CLINIC_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

export const formatAgendaTime = (startsAt: string) => timeFormat.format(new Date(startsAt));
