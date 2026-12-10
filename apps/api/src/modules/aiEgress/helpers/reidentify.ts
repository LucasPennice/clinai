import type { ReidentificationMap } from '../types.ts';

export const reidentify = (value: unknown, map: ReidentificationMap): unknown => {
  if (typeof value === 'string') {
    return [...map].reduce((text, [pseudonym, original]) => text.replaceAll(pseudonym, original), value);
  }

  if (Array.isArray(value)) return value.map((item) => reidentify(item, map));

  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, reidentify(item, map)])
    );
  }

  return value;
};
