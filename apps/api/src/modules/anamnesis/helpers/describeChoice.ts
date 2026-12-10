import type { TreeOption } from '../types.ts';

const OPTION_SEPARATOR = ', ';

export const describeChoice = (options: TreeOption[], otherText: string | undefined) =>
  options
    .map((option) => (option.isOther && otherText ? `${option.text}: ${otherText}` : option.text))
    .join(OPTION_SEPARATOR);
