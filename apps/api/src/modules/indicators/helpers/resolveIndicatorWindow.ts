import type { IndicatorsQuery } from '@clinai/api';
import { IndicatorPeriod } from '@clinai/domain';
import { clinicDayRange } from '@backend/utils/clinicTime/clinicDayRange.ts';
import type { IndicatorWindow } from '../types.ts';

const MONTHS_IN_LAST_PERIOD = 3;

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

const shiftMonths = (clinicDate: string, months: number, day?: number) => {
  const date = new Date(`${clinicDate}T00:00:00Z`);
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);

  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day ?? Number(clinicDate.slice(8, 10)), lastDay));

  return isoDate(date);
};

const periodDates = (query: IndicatorsQuery, today: string) => {
  switch (query.period) {
    case IndicatorPeriod.PreviousMonth: {
      const from = shiftMonths(today, -1, 1);

      return { from, to: shiftMonths(from, 0, 31) };
    }
    case IndicatorPeriod.LastThreeMonths:
      return { from: shiftMonths(today, -MONTHS_IN_LAST_PERIOD), to: today };
    case IndicatorPeriod.Range:
      return { from: query.from ?? today, to: query.to ?? today };
    default:
      return { from: shiftMonths(today, 0, 1), to: today };
  }
};

export const resolveIndicatorWindow = (query: IndicatorsQuery, today: string): IndicatorWindow => {
  const { from, to } = periodDates(query, today);

  return {
    from,
    to,
    startsFrom: clinicDayRange(from).from,
    startsBefore: clinicDayRange(to).to
  };
};
