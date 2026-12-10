import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import type { FinishedActionsProps } from '@mobile/features/PatientConversation/_Types/FinishedActionsProps';

const { conversation } = getTranslations('conversation');

function FinishedActionsComponent(props: FinishedActionsProps) {
  const { onOpenSummary } = props;

  return (
    <Button
      testID={PatientConversationTestId.OpenSummaryButton}
      onPress={onOpenSummary}
      style={styles.button}
    >
      <Text style={styles.label}>{conversation.openSummary}</Text>
    </Button>
  );
}

export const FinishedActions = memo(FinishedActionsComponent);

const styles = StyleSheet.create((theme) => ({
  button: {
    height: theme.sizes.control,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary
  },
  label: {
    ...theme.typography.button,
    color: theme.colors.onPrimary
  }
}));
