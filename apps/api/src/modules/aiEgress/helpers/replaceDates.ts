import { describeDate } from './describeDate.ts';

const MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre'
];
const TWO_DIGIT_YEAR_PIVOT = 50;
const ARTICLE = '(?:\\b(el|del)\\s+)?';

const withArticle = (pattern: string, flags = 'g') => new RegExp(`${ARTICLE}${pattern}`, flags);

const ISO_DATE = withArticle(
  '\\b(\\d{4})-(\\d{2})-(\\d{2})(?:T[\\d:.]+(?:Z|[+-]\\d{2}:?\\d{2})?)?(?![\\d-])'
);
const NUMERIC_DATE = withArticle('\\b(\\d{1,2})[/.-](\\d{1,2})[/.-](\\d{4}|\\d{2})\\b');
const LONG_DATE = withArticle(
  `\\b(\\d{1,2}) de (${MONTHS.join('|')})(?: (?:de|del) (\\d{4}))?\\b`,
  'gi'
);

const fullYear = (year: string, at: Date) => {
  if (year.length === 4) return Number(year);

  const century = Math.floor(at.getUTCFullYear() / 100) * 100;
  const candidate = century + Number(year);

  return candidate > at.getUTCFullYear() + TWO_DIGIT_YEAR_PIVOT ? candidate - 100 : candidate;
};

const utcDate = (year: number, month: number, day: number) => {
  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? date : null;
};

export const replaceDates = (text: string, props: { at: Date; birthDate: Date | null }) => {
  const describe = (match: string, article: string | undefined, date: Date | null) => {
    if (!date) return match;

    const description = describeDate({ date, ...props });

    return article?.toLowerCase() === 'del' ? `de ${description}` : description;
  };

  return text
    .replace(ISO_DATE, (match, article: string | undefined, year: string, month: string, day: string) =>
      describe(match, article, utcDate(Number(year), Number(month), Number(day)))
    )
    .replace(
      NUMERIC_DATE,
      (match, article: string | undefined, day: string, month: string, year: string) =>
        describe(match, article, utcDate(fullYear(year, props.at), Number(month), Number(day)))
    )
    .replace(
      LONG_DATE,
      (match, article: string | undefined, day: string, month: string, year: string | undefined) =>
        describe(
          match,
          article,
          utcDate(
            year ? Number(year) : props.at.getUTCFullYear(),
            MONTHS.indexOf(month.toLowerCase()) + 1,
            Number(day)
          )
        )
    );
};
