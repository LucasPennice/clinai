import { memo } from 'react';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { DIALOG_WIDTH } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisLayout';
import { DoctorDiagnosisTestId } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisTestIds';
import type { DiagnosisDialogProps } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisDialogProps';

function DiagnosisDialogComponent(props: DiagnosisDialogProps) {
  const {
    testID,
    title,
    message,
    warning,
    cancelLabel,
    cancelTestID,
    acceptLabel,
    acceptTestID,
    onCancel,
    onAccept
  } = props;

  return (
    <Box style={styles.overlay}>
      <Box testID={testID} style={styles.dialog}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.message}>{message}</Text>
        {warning && (
          <Box style={styles.warning}>
            <Icon name={IconName.Alert} color="onWarning" size={18} />
            <Text testID={DoctorDiagnosisTestId.ConfirmWarning} style={styles.warningText}>
              {warning}
            </Text>
          </Box>
        )}
        <Box style={styles.actions}>
          <Button
            testID={cancelTestID}
            accessibilityLabel={cancelLabel}
            onPress={onCancel}
            style={styles.secondary}
          >
            <Text style={styles.secondaryLabel}>{cancelLabel}</Text>
          </Button>
          <Button
            testID={acceptTestID}
            accessibilityLabel={acceptLabel}
            onPress={onAccept}
            style={styles.primary}
          >
            <Text style={styles.primaryLabel}>{acceptLabel}</Text>
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export const DiagnosisDialog = memo(DiagnosisDialogComponent);

const styles = StyleSheet.create((theme) => ({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    _web: {
      position: 'fixed'
    },
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.scrim,
    zIndex: 2
  },
  dialog: {
    width: DIALOG_WIDTH,
    maxWidth: '100%',
    gap: theme.spacing.md,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.heavy
  },
  title: {
    ...theme.typography.title,
    fontSize: 22,
    color: theme.colors.text
  },
  message: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  warning: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.warningSurface
  },
  warningText: {
    ...theme.typography.body,
    flexShrink: 1,
    color: theme.colors.onWarning
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: theme.spacing.sm
  },
  secondary: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center'
  },
  secondaryLabel: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.text
  },
  primary: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primaryLabel: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.onPrimary
  }
}));
