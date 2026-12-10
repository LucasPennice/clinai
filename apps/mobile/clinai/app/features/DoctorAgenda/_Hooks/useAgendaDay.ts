import { useState } from 'react';
import { AgendaFilter } from '@clinai/domain';
import { shiftIsoDate } from '@mobile/data/utils/shiftIsoDate';
import { toClinicIsoDate } from '@mobile/data/utils/toClinicIsoDate';

export function useAgendaDay() {
  const today = toClinicIsoDate(new Date());
  const [date, setDate] = useState(today);
  const [filter, setFilter] = useState(AgendaFilter.All);

  return {
    date,
    filter,
    isToday: date === today,
    setFilter,
    goToDate: setDate,
    goToToday: () => setDate(today),
    goToPreviousDay: () => setDate(shiftIsoDate(date, -1)),
    goToNextDay: () => setDate(shiftIsoDate(date, 1))
  };
}
