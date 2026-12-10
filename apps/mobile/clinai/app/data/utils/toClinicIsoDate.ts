import { CLINIC_TIME_ZONE } from '@clinai/config';

const clinicDateFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: CLINIC_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
});

export const toClinicIsoDate = (at: Date) => clinicDateFormat.format(at);
