import { CLINIC_TIME_ZONE } from '@clinai/config';

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;
const OFFSET_PATTERN = /GMT([+-])(\d{2}):(\d{2})/;

const offsetFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: CLINIC_TIME_ZONE,
  timeZoneName: 'longOffset'
});

const offsetMinutesAt = (at: Date) => {
  const [, sign, hours, minutes] = OFFSET_PATTERN.exec(offsetFormat.format(at)) ?? [];

  if (!sign || !hours || !minutes) return 0;

  const magnitude = Number(hours) * 60 + Number(minutes);

  return sign === '-' ? -magnitude : magnitude;
};

const clinicMidnight = (utcMidnight: number) =>
  new Date(utcMidnight - offsetMinutesAt(new Date(utcMidnight)) * MS_PER_MINUTE);

export const clinicDayRange = (clinicDate: string) => {
  const utcMidnight = Date.parse(`${clinicDate}T00:00:00Z`);

  return { from: clinicMidnight(utcMidnight), to: clinicMidnight(utcMidnight + MS_PER_DAY) };
};
