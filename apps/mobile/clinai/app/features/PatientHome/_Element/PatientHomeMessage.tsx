import { memo } from 'react';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import type { PatientHomeMessageProps } from '@mobile/features/PatientHome/_Types/PatientHomeMessageProps';

function PatientHomeMessageComponent(props: PatientHomeMessageProps) {
  const { message, testID } = props;

  return (
    <Text testID={testID} style={styles.message}>
      {message}
    </Text>
  );
}

export const PatientHomeMessage = memo(PatientHomeMessageComponent);

const styles = StyleSheet.create((theme) => ({
  message: {
    color: theme.colors.textMuted,
    textAlign: 'center',
    paddingVertical: theme.spacing.lg
  }
}));
