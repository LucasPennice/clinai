import { memo } from 'react';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { PatientConsentTestId } from '@mobile/features/PatientConsent/_Constants/patientConsentTestIds';
import type { ConsentErrorProps } from '@mobile/features/PatientConsent/_Types/ConsentErrorProps';

function ConsentErrorComponent(props: ConsentErrorProps) {
  const { message } = props;

  return (
    <Box testID={PatientConsentTestId.Error} style={styles.banner}>
      <Text accessibilityRole="alert" style={styles.message}>
        {message}
      </Text>
    </Box>
  );
}

export const ConsentError = memo(ConsentErrorComponent);

const styles = StyleSheet.create((theme) => ({
  banner: {
    padding: theme.spacing.md - 2,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.dangerSurface
  },
  message: {
    ...theme.typography.label,
    color: theme.colors.onDanger
  }
}));
