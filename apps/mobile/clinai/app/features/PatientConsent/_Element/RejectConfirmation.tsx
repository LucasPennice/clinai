import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { PatientConsentTestId } from '@mobile/features/PatientConsent/_Constants/patientConsentTestIds';
import type { RejectConfirmationProps } from '@mobile/features/PatientConsent/_Types/RejectConfirmationProps';

const { consent } = getTranslations('consent');

function RejectConfirmationComponent(props: RejectConfirmationProps) {
  const { isPending, onConfirm, onCancel } = props;

  return (
    <Box testID={PatientConsentTestId.RejectConfirmation} style={styles.card}>
      <Text variant={TextVariant.Label} accessibilityRole="header" style={styles.title}>
        {consent.confirmRejectTitle}
      </Text>
      <Text style={styles.body}>{consent.confirmRejectBody}</Text>
      <Content style={styles.actions}>
        <Button
          testID={PatientConsentTestId.ConfirmRejectButton}
          disabled={isPending}
          onPress={onConfirm}
          style={styles.confirm}
        >
          <Text style={styles.confirmLabel}>{consent.confirmReject}</Text>
        </Button>
        <Button
          testID={PatientConsentTestId.CancelRejectButton}
          disabled={isPending}
          onPress={onCancel}
          style={styles.cancel}
        >
          <Text style={styles.cancelLabel}>{consent.cancelReject}</Text>
        </Button>
      </Content>
    </Box>
  );
}

export const RejectConfirmation = memo(RejectConfirmationComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    gap: theme.spacing.sm
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
    color: theme.colors.text
  },
  body: {
    ...theme.typography.body,
    fontSize: 15,
    lineHeight: 21,
    color: theme.colors.textMuted
  },
  actions: {
    marginTop: theme.spacing.sm,
    gap: theme.spacing.sm
  },
  confirm: {
    height: theme.sizes.control,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.danger,
    alignItems: 'center',
    justifyContent: 'center'
  },
  confirmLabel: {
    ...theme.typography.button,
    color: theme.colors.onPrimary
  },
  cancel: {
    height: theme.sizes.control - 4,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelLabel: {
    ...theme.typography.button,
    fontSize: 16,
    color: theme.colors.text
  }
}));
