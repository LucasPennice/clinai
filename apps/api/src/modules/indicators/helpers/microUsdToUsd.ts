const MICRO_USD_PER_REPORTED_UNIT = 100;
const REPORTED_UNITS_PER_USD = 10_000;

export const microUsdToUsd = (microUsd: number) =>
  Math.round(microUsd / MICRO_USD_PER_REPORTED_UNIT) / REPORTED_UNITS_PER_USD;
