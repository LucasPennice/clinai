import { memo } from 'react';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import type { AgendaFilterChipProps } from '@mobile/features/DoctorAgenda/_Types/AgendaFilterChipProps';

function AgendaFilterChipComponent(props: AgendaFilterChipProps) {
  const { label, isSelected, onPress } = props;

  const chipStyles = styles.useVariants({ isSelected });

  return (
    <Button
      accessibilityLabel={label}
      isSelected={isSelected}
      onPress={onPress}
      style={chipStyles.chip}
    >
      <Text style={chipStyles.label}>{label}</Text>
    </Button>
  );
}

export const AgendaFilterChip = memo(AgendaFilterChipComponent);

const styles = StyleSheet.create((theme) => ({
  chip: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    justifyContent: 'center',
    variants: {
      isSelected: {
        true: { borderColor: theme.colors.primary, backgroundColor: theme.colors.primary },
        false: { borderColor: theme.colors.borderStrong, backgroundColor: theme.colors.surface }
      }
    }
  },
  label: {
    ...theme.typography.body,
    variants: {
      isSelected: {
        true: { fontFamily: theme.typography.label.fontFamily, color: theme.colors.onPrimary },
        false: { color: theme.colors.text }
      }
    }
  }
}));
