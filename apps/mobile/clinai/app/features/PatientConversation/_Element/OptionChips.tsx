import { memo } from 'react';
import { Pressable } from 'react-native';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { CONTROL_SIZE } from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import type { OptionChipsProps } from '@mobile/features/PatientConversation/_Types/OptionChipsProps';

function OptionChipsComponent(props: OptionChipsProps) {
  const { options, selectedIds, isDisabled, onPress } = props;

  return (
    <Content style={styles.row}>
      {options.map((option) => {
        const isSelected = selectedIds.includes(option.id);
        const chipStyles = styles.useVariants({ isSelected });

        return (
          <Pressable
            key={option.id}
            testID={PatientConversationTestId.Option}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected, disabled: isDisabled }}
            disabled={isDisabled}
            onPress={() => onPress(option)}
            style={chipStyles.chip}
          >
            <Text style={chipStyles.label}>{option.text}</Text>
          </Pressable>
        );
      })}
    </Content>
  );
}

export const OptionChips = memo(OptionChipsComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm
  },
  chip: {
    minHeight: CONTROL_SIZE,
    justifyContent: 'center',
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: 1.5,
    variants: {
      isSelected: {
        true: {
          borderColor: theme.colors.primary,
          backgroundColor: theme.colors.primary
        },
        false: {
          borderColor: theme.colors.primary,
          backgroundColor: theme.colors.surface
        }
      }
    }
  },
  label: {
    ...theme.typography.label,
    variants: {
      isSelected: {
        true: { color: theme.colors.onPrimary },
        false: { color: theme.colors.primary }
      }
    }
  }
}));
