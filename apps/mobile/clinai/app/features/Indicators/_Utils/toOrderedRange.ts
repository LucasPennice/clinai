export const toOrderedRange = (first: string, second: string) =>
  first <= second ? { from: first, to: second } : { from: second, to: first };
