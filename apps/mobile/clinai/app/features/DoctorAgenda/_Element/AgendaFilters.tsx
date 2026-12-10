import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { AGENDA_FILTER_OPTIONS } from '@mobile/features/DoctorAgenda/_Constants/agendaFilterOptions';
import type { AgendaFiltersProps } from '@mobile/features/DoctorAgenda/_Types/AgendaFiltersProps';
import { AgendaFilterChip } from './AgendaFilterChip';

const { doctorAgenda } = getTranslations('doctorAgenda');

function AgendaFiltersComponent(props: AgendaFiltersProps) {
  const { filter, onChange } = props;

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={doctorAgenda.filtersLabel}
      style={styles.filters}
    >
      {AGENDA_FILTER_OPTIONS.map((option) => (
        <AgendaFilterChip
          key={option.filter}
          label={option.label}
          isSelected={option.filter === filter}
          onPress={() => onChange(option.filter)}
        />
      ))}
    </View>
  );
}

export const AgendaFilters = memo(AgendaFiltersComponent);

const styles = StyleSheet.create((theme) => ({
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm
  }
}));
