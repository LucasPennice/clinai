import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { PatientConsentTestId } from '@mobile/features/PatientConsent/_Constants/patientConsentTestIds';
import type { ConsentActionsProps } from '@mobile/features/PatientConsent/_Types/ConsentActionsProps';

const { consent } = getTranslations('consent');

function ConsentActionsComponent(props: ConsentActionsProps) {
  const { isPending, onAccept, onReject } = props;

  return (
    <Content style={styles.actions}>
      <Button
        testID={PatientConsentTestId.AcceptButton}
        disabled={isPending}
        onPress={onAccept}
        style={styles.accept}
      >
        <Text style={styles.acceptLabel}>{consent.accept}</Text>
      </Button>
      <Button
        testID={PatientConsentTestId.RejectButton}
        disabled={isPending}
        onPress={onReject}
        style={styles.reject}
      >
        <Text style={styles.rejectLabel}>{consent.reject}</Text>
      </Button>
    </Content>
  );
}

export const ConsentActions = memo(ConsentActionsComponent);

const styles = StyleSheet.create((theme) => ({
  actions: {
    gap: theme.spacing.sm + 2
  },
  accept: {
    height: theme.sizes.control,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  acceptLabel: {
    ...theme.typography.button,
    color: theme.colors.onPrimary
  },
  reject: {
    height: theme.sizes.control - 4,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center'
  },
  rejectLabel: {
    ...theme.typography.button,
    fontSize: 16,
    color: theme.colors.text
  }
}));
