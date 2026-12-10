import { memo } from 'react';
import { type IndicatorFilterOptionDto, IndicatorPeriod } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { StyleSheet } from 'react-native-unistyles';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import { PERIOD_OPTIONS } from '@mobile/features/Indicators/_Constants/periodOptions';
import type { IndicatorsFiltersProps } from '@mobile/features/Indicators/_Types/IndicatorsFiltersProps';
import { FilterGroup } from './FilterGroup';
import { RangeDateField } from './RangeDateField';

const { indicators } = getTranslations('indicators');

const PERIOD_FILTER_OPTIONS = PERIOD_OPTIONS.map((option) => ({
  id: option.period,
  label: option.label
}));

const toFilterOption = (option: IndicatorFilterOptionDto) => ({
  id: option.id,
  label: option.name
});

const isPeriod = (id: string | null): id is IndicatorPeriod =>
  PERIOD_OPTIONS.some((option) => option.period === id);

function IndicatorsFiltersComponent(props: IndicatorsFiltersProps) {
  const {
    period,
    rangeFrom,
    rangeTo,
    doctorId,
    specialtyId,
    filterOptions,
    onSelectPeriod,
    onChangeRangeFrom,
    onChangeRangeTo,
    onSelectDoctor,
    onSelectSpecialty
  } = props;

  return (
    <Box style={styles.filters}>
      <Box style={styles.row}>
        <FilterGroup
          label={indicators.periodLabel}
          options={PERIOD_FILTER_OPTIONS}
          selectedId={period}
          onSelect={(id) => isPeriod(id) && onSelectPeriod(id)}
        />
        {period === IndicatorPeriod.Range && (
          <Box style={styles.range}>
            <RangeDateField
              label={indicators.rangeFromLabel}
              isoDate={rangeFrom}
              testID={IndicatorsTestId.RangeFrom}
              onChange={onChangeRangeFrom}
            />
            <RangeDateField
              label={indicators.rangeToLabel}
              isoDate={rangeTo}
              testID={IndicatorsTestId.RangeTo}
              onChange={onChangeRangeTo}
            />
          </Box>
        )}
      </Box>
      {filterOptions && (
        <Box style={styles.row}>
          <FilterGroup
            label={indicators.doctorLabel}
            options={[
              { id: null, label: indicators.allDoctors },
              ...filterOptions.doctors.map(toFilterOption)
            ]}
            selectedId={doctorId}
            onSelect={onSelectDoctor}
          />
          <FilterGroup
            label={indicators.specialtyLabel}
            options={[
              { id: null, label: indicators.allSpecialties },
              ...filterOptions.specialties.map(toFilterOption)
            ]}
            selectedId={specialtyId}
            onSelect={onSelectSpecialty}
          />
        </Box>
      )}
    </Box>
  );
}

export const IndicatorsFilters = memo(IndicatorsFiltersComponent);

const styles = StyleSheet.create((theme) => ({
  filters: {
    gap: theme.spacing.md
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.lg
  },
  range: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md
  }
}));
