import { memo } from 'react';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import type { ConversationNoticeProps } from '@mobile/features/PatientConversation/_Types/ConversationNoticeProps';

function ConversationNoticeComponent(props: ConversationNoticeProps) {
  const { message, testID } = props;

  return (
    <Box testID={testID} style={styles.notice}>
      <Text accessibilityRole="alert" style={styles.text}>
        {message}
      </Text>
    </Box>
  );
}

export const ConversationNotice = memo(ConversationNoticeComponent);

const styles = StyleSheet.create((theme) => ({
  notice: {
    padding: theme.spacing.md - 2,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted
  },
  text: {
    ...theme.typography.label,
    color: theme.colors.text
  }
}));
