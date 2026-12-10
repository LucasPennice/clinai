import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { CONTROL_SIZE } from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import type { PendingFollowUpCardProps } from '@mobile/features/PatientConversation/_Types/PendingFollowUpCardProps';

const { conversation } = getTranslations('conversation');

function PendingFollowUpCardComponent(props: PendingFollowUpCardProps) {
  const { isPending, onRetry, onSkip } = props;

  return (
    <Box testID={PatientConversationTestId.Pending} style={styles.card}>
      <Text variant={TextVariant.Label} accessibilityRole="alert" style={styles.title}>
        {conversation.pendingTitle}
      </Text>
      <Content style={styles.actions}>
        <Button
          testID={PatientConversationTestId.RetryButton}
          disabled={isPending}
          onPress={onRetry}
          style={styles.retry}
        >
          <Text style={styles.retryLabel}>{conversation.retry}</Text>
        </Button>
        <Button
          testID={PatientConversationTestId.SkipButton}
          disabled={isPending}
          onPress={onSkip}
          style={styles.skip}
        >
          <Text style={styles.skipLabel}>{conversation.skip}</Text>
        </Button>
      </Content>
    </Box>
  );
}

export const PendingFollowUpCard = memo(PendingFollowUpCardComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.warningSurface,
    gap: theme.spacing.md - 4
  },
  title: {
    color: theme.colors.onWarning
  },
  actions: {
    gap: theme.spacing.sm
  },
  retry: {
    height: CONTROL_SIZE,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  retryLabel: {
    ...theme.typography.button,
    fontSize: 16,
    color: theme.colors.onPrimary
  },
  skip: {
    height: CONTROL_SIZE,
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center'
  },
  skipLabel: {
    ...theme.typography.button,
    fontSize: 16,
    color: theme.colors.primary
  }
}));
