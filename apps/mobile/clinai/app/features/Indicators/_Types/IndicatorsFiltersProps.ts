import type { IndicatorPeriod, IndicatorsDto } from '@clinai/domain';

export interface IndicatorsFiltersProps {
  period: IndicatorPeriod;

  rangeFrom: string;

  rangeTo: string;

  doctorId: string | null;

  specialtyId: string | null;

  filterOptions: IndicatorsDto['filterOptions'];

  onSelectPeriod: (period: IndicatorPeriod) => void;

  onChangeRangeFrom: (isoDate: string) => void;

  onChangeRangeTo: (isoDate: string) => void;

  onSelectDoctor: (doctorId: string | null) => void;

  onSelectSpecialty: (specialtyId: string | null) => void;
}
