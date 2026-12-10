import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { BUBBLE_CORNER } from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';

const { conversation } = getTranslations('conversation');

function TypingIndicatorComponent() {
  return (
    <Box testID={PatientConversationTestId.Typing} style={styles.bubble}>
      <Text accessibilityRole="text" style={styles.text}>
        {conversation.typing}
      </Text>
    </Box>
  );
}

export const TypingIndicator = memo(TypingIndicatorComponent);

const styles = StyleSheet.create((theme) => ({
  bubble: {
    alignSelf: 'flex-start',
    paddingVertical: theme.spacing.sm + 2,
    paddingHorizontal: theme.spacing.md - 2,
    borderRadius: theme.radius.lg,
    borderTopLeftRadius: BUBBLE_CORNER,
    backgroundColor: theme.colors.surfaceMuted
  },
  text: {
    ...theme.typography.caption,
    fontStyle: 'italic',
    color: theme.colors.textMuted
  }
}));
