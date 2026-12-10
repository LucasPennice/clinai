import { memo } from 'react';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import type { FilterGroupProps } from '@mobile/features/Indicators/_Types/FilterGroupProps';
import { FilterChip } from './FilterChip';

function FilterGroupComponent(props: FilterGroupProps) {
  const { label, options, selectedId, onSelect } = props;

  return (
    <View accessibilityRole="tablist" accessibilityLabel={label} style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      {options.map((option) => (
        <FilterChip
          key={option.id ?? 'all'}
          label={option.label}
          isSelected={option.id === selectedId}
          onPress={() => onSelect(option.id)}
        />
      ))}
    </View>
  );
}

export const FilterGroup = memo(FilterGroupComponent);

const styles = StyleSheet.create((theme) => ({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  label: {
    ...theme.typography.label,
    color: theme.colors.textMuted,
    marginRight: theme.spacing.xs
  }
}));
