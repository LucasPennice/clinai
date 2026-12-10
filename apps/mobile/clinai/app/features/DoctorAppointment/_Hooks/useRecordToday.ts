import { useState } from 'react';
import { toClinicIsoDate } from '@mobile/data/utils/toClinicIsoDate';

export function useRecordToday() {
  const [today] = useState(() => toClinicIsoDate(new Date()));

  return today;
}
