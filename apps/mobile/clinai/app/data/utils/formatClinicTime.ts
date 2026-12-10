import { CLINIC_TIME_ZONE } from '@clinai/config';

const timeFormat = new Intl.DateTimeFormat('es-AR', {
  timeZone: CLINIC_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23'
});

export const formatClinicTime = (at: string) => timeFormat.format(new Date(at));
