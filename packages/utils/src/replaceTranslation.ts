const PLACEHOLDER_PATTERN = /\{\{[^}]+\}\}/g;

export const replaceTranslation = (translation: string, values: Array<string | number>): string => {
  let index = 0;

  return translation.replace(PLACEHOLDER_PATTERN, (placeholder) => {
    const value = values[index];
    index += 1;
    return value === undefined ? placeholder : String(value);
  });
};
