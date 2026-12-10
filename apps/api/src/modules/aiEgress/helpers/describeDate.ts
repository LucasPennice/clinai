const MS_PER_DAY = 86_400_000;
const DAYS_PER_MONTH = 30;
const DAYS_PER_YEAR = 365;

const plural = (count: number, singular: string, pluralForm: string) =>
  `${count} ${count === 1 ? singular : pluralForm}`;

const span = (days: number) => {
  if (days < DAYS_PER_MONTH * 2) return plural(days, 'día', 'días');

  if (days < DAYS_PER_YEAR * 2) return plural(Math.round(days / DAYS_PER_MONTH), 'mes', 'meses');

  return plural(Math.floor(days / DAYS_PER_YEAR), 'año', 'años');
};

const ageInYears = (birthDate: Date, at: Date) => {
  const years = at.getUTCFullYear() - birthDate.getUTCFullYear();
  const hadBirthday =
    at.getUTCMonth() > birthDate.getUTCMonth() ||
    (at.getUTCMonth() === birthDate.getUTCMonth() && at.getUTCDate() >= birthDate.getUTCDate());

  return hadBirthday ? years : years - 1;
};

const startOfDay = (date: Date) =>
  Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());

export const describeDate = (props: { date: Date; at: Date; birthDate: Date | null }) => {
  if (props.birthDate && startOfDay(props.date) === startOfDay(props.birthDate)) {
    return `hace ${plural(ageInYears(props.birthDate, props.at), 'año', 'años')}`;
  }

  const days = Math.round((startOfDay(props.date) - startOfDay(props.at)) / MS_PER_DAY);

  if (days === 0) return 'hoy';

  return days < 0 ? `hace ${span(-days)}` : `dentro de ${span(days)}`;
};
