import { memo } from 'react';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { PatientStudiesTestId } from '@mobile/features/PatientStudies/_Constants/patientStudiesTestIds';
import type { StudyTypeOptionProps } from '@mobile/features/PatientStudies/_Types/StudyTypeOptionProps';

const OPTION_MIN_HEIGHT = 44;

function StudyTypeOptionComponent(props: StudyTypeOptionProps) {
  const { type, label, isSelected, onSelect } = props;
  const optionStyles = styles.useVariants({ isSelected });

  return (
    <Button
      testID={`${PatientStudiesTestId.TypeOption}-${type}`}
      accessibilityLabel={label}
      onPress={() => onSelect(type)}
      style={optionStyles.option}
    >
      <Text style={optionStyles.label}>{label}</Text>
    </Button>
  );
}

export const StudyTypeOption = memo(StudyTypeOptionComponent);

const styles = StyleSheet.create((theme) => ({
  option: {
    minHeight: OPTION_MIN_HEIGHT,
    paddingHorizontal: theme.spacing.md - 2,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    variants: {
      isSelected: {
        true: { borderColor: theme.colors.primary, backgroundColor: theme.colors.surfaceMuted },
        false: { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }
      }
    }
  },
  label: {
    ...theme.typography.caption,
    fontSize: 15,
    variants: {
      isSelected: {
        true: { color: theme.colors.primary, fontFamily: theme.typography.label.fontFamily },
        false: { color: theme.colors.text }
      }
    }
  }
}));
