import { memo } from 'react';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import type { AgendaMessageProps } from '@mobile/features/DoctorAgenda/_Types/AgendaMessageProps';

function AgendaMessageComponent(props: AgendaMessageProps) {
  const { message, testID } = props;

  return (
    <Box style={styles.message}>
      <Text testID={testID} style={styles.text}>
        {message}
      </Text>
    </Box>
  );
}

export const AgendaMessage = memo(AgendaMessageComponent);

const styles = StyleSheet.create((theme) => ({
  message: {
    padding: theme.spacing.xl,
    alignItems: 'center'
  },
  text: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));
