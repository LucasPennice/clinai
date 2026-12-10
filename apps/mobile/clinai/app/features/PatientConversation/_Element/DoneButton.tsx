import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { CONTROL_SIZE } from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import type { DoneButtonProps } from '@mobile/features/PatientConversation/_Types/DoneButtonProps';

const { conversation } = getTranslations('conversation');

function DoneButtonComponent(props: DoneButtonProps) {
  const { isDisabled, onPress } = props;
  const buttonStyles = styles.useVariants({ isDisabled });

  return (
    <Button
      testID={PatientConversationTestId.DoneButton}
      disabled={isDisabled}
      onPress={onPress}
      style={buttonStyles.button}
    >
      <Text style={styles.label}>{conversation.done}</Text>
    </Button>
  );
}

export const DoneButton = memo(DoneButtonComponent);

const styles = StyleSheet.create((theme) => ({
  button: {
    height: CONTROL_SIZE,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
    variants: {
      isDisabled: {
        true: { opacity: 0.5 },
        false: { opacity: 1 }
      }
    }
  },
  label: {
    ...theme.typography.button,
    fontSize: 16,
    color: theme.colors.onPrimary
  }
}));
