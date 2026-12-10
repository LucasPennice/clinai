const DATE_INPUT_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export const parseStudyDate = (input: string) => {
  const match = DATE_INPUT_PATTERN.exec(input);

  if (!match) return null;

  const [, day, month, year] = match;
  const isoDate = `${year}-${month}-${day}`;
  const parsed = new Date(`${isoDate}T00:00:00Z`);

  return parsed.toISOString().startsWith(isoDate) ? isoDate : null;
};
