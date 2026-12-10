import { AGENDA_LOCALE } from '@mobile/features/DoctorAgenda/_Constants/agendaFormat';

const dayFormat = new Intl.DateTimeFormat(AGENDA_LOCALE, {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long'
});

export const formatAgendaDay = (isoDate: string) => {
  const day = dayFormat.format(new Date(`${isoDate}T12:00:00Z`)).replace(',', '');

  return `${day.charAt(0).toUpperCase()}${day.slice(1)}`;
};
