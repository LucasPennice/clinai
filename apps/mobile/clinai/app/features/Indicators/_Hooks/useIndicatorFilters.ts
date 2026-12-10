import { useState } from 'react';
import type { IndicatorsQueryInput } from '@clinai/api';
import { IndicatorPeriod } from '@clinai/domain';
import { toClinicIsoDate } from '@mobile/data/utils/toClinicIsoDate';
import { toOrderedRange } from '@mobile/features/Indicators/_Utils/toOrderedRange';

const firstDayOfMonth = (isoDate: string) => `${isoDate.slice(0, 8)}01`;

export function useIndicatorFilters() {
  const today = toClinicIsoDate(new Date());
  const [period, setPeriod] = useState(IndicatorPeriod.ThisMonth);
  const [rangeFrom, setRangeFrom] = useState(firstDayOfMonth(today));
  const [rangeTo, setRangeTo] = useState(today);
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [specialtyId, setSpecialtyId] = useState<string | null>(null);

  const query: IndicatorsQueryInput = {
    period,
    ...(period === IndicatorPeriod.Range ? toOrderedRange(rangeFrom, rangeTo) : {}),
    ...(doctorId ? { doctorId } : {}),
    ...(specialtyId ? { specialtyId } : {})
  };

  return {
    period,
    rangeFrom,
    rangeTo,
    doctorId,
    specialtyId,
    query,
    selectPeriod: setPeriod,
    setRangeFrom,
    setRangeTo,
    selectDoctor: setDoctorId,
    selectSpecialty: setSpecialtyId
  };
}
