import { memo } from 'react';
import { Pressable } from 'react-native';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { CONTROL_SIZE } from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import { SCALE_VALUES } from '@mobile/features/PatientConversation/_Constants/scaleValues';
import type { ScaleOptionsProps } from '@mobile/features/PatientConversation/_Types/ScaleOptionsProps';

function ScaleOptionsComponent(props: ScaleOptionsProps) {
  const { isDisabled, onPress } = props;

  return (
    <Content style={styles.row}>
      {SCALE_VALUES.map((value) => (
        <Pressable
          key={value}
          testID={PatientConversationTestId.ScaleOption}
          accessibilityRole="button"
          accessibilityState={{ disabled: isDisabled }}
          disabled={isDisabled}
          onPress={() => onPress(value)}
          style={styles.cell}
        >
          <Text style={styles.label}>{String(value)}</Text>
        </Pressable>
      ))}
    </Content>
  );
}

export const ScaleOptions = memo(ScaleOptionsComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.xs + 2
  },
  cell: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface
  },
  label: {
    ...theme.typography.button,
    fontSize: 16,
    color: theme.colors.primary
  }
}));
