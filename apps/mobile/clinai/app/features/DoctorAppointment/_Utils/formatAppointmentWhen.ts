import { CLINIC_TIME_ZONE } from '@clinai/config';
import { getTranslations } from '@clinai/i18n';
import { replaceTranslation } from '@clinai/utils';

const { doctorAppointment } = getTranslations('doctorAppointment');

const dateFormat = new Intl.DateTimeFormat('es-AR', {
  timeZone: CLINIC_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long'
});

const timeFormat = new Intl.DateTimeFormat('es-AR', {
  timeZone: CLINIC_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

export const formatAppointmentWhen = (startsAt: string) => {
  const instant = new Date(startsAt);

  return replaceTranslation(doctorAppointment.when, [
    dateFormat.format(instant),
    timeFormat.format(instant)
  ]);
};
