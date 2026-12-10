import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { MessageTone } from '@mobile/features/PatientConversation/_Constants/MessageTone';
import {
  BUBBLE_CORNER,
  BUBBLE_MAX_WIDTH,
  NOTICE_ICON_SIZE
} from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import type { MessageBubbleProps } from '@mobile/features/PatientConversation/_Types/MessageBubbleProps';
import { getMessageTone } from '@mobile/features/PatientConversation/_Utils/getMessageTone';

const { conversation } = getTranslations('conversation');

function MessageBubbleComponent(props: MessageBubbleProps) {
  const { message } = props;
  const tone = getMessageTone(message);
  const toneStyles = styles.useVariants({ tone });

  if (tone === MessageTone.Urgent) {
    return (
      <Content testID={PatientConversationTestId.UrgentNotice} style={styles.urgent}>
        <Icon name={IconName.Alert} color="onDanger" size={NOTICE_ICON_SIZE} />
        <Text accessibilityRole="alert" style={styles.urgentText}>
          {message.text}
        </Text>
      </Content>
    );
  }

  return (
    <Content style={toneStyles.wrapper}>
      <Box
        testID={
          tone === MessageTone.Closing
            ? PatientConversationTestId.ClosingNotice
            : PatientConversationTestId.Message
        }
        style={toneStyles.bubble}
      >
        <Text style={toneStyles.text}>{message.text}</Text>
      </Box>
      {tone === MessageTone.AiQuestion && (
        <Text testID={PatientConversationTestId.AiCaption} style={styles.caption}>
          {conversation.aiCaption}
        </Text>
      )}
    </Content>
  );
}

export const MessageBubble = memo(MessageBubbleComponent);

const styles = StyleSheet.create((theme) => ({
  wrapper: {
    maxWidth: BUBBLE_MAX_WIDTH,
    gap: theme.spacing.xs,
    variants: {
      tone: {
        question: { alignSelf: 'flex-start' },
        aiQuestion: { alignSelf: 'flex-start' },
        answer: { alignSelf: 'flex-end' },
        urgent: {},
        closing: { alignSelf: 'flex-start' }
      }
    }
  },
  bubble: {
    paddingVertical: theme.spacing.md - 4,
    paddingHorizontal: theme.spacing.md - 2,
    borderRadius: theme.radius.lg,
    variants: {
      tone: {
        question: {
          backgroundColor: theme.colors.surface,
          borderTopLeftRadius: BUBBLE_CORNER,
          ...theme.shadow.light
        },
        aiQuestion: {
          backgroundColor: theme.colors.surface,
          borderTopLeftRadius: BUBBLE_CORNER,
          ...theme.shadow.light
        },
        answer: {
          backgroundColor: theme.colors.brandSurface,
          borderTopRightRadius: BUBBLE_CORNER
        },
        urgent: {},
        closing: {
          backgroundColor: theme.colors.successSurface,
          borderTopLeftRadius: BUBBLE_CORNER
        }
      }
    }
  },
  text: {
    ...theme.typography.body,
    variants: {
      tone: {
        question: { color: theme.colors.text },
        aiQuestion: { color: theme.colors.text },
        answer: { color: theme.colors.onBrandSurface },
        urgent: {},
        closing: { color: theme.colors.onSuccess }
      }
    }
  },
  caption: {
    ...theme.typography.caption,
    fontSize: 12,
    color: theme.colors.textMuted,
    paddingLeft: theme.spacing.xs
  },
  urgent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    padding: theme.spacing.md - 2,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.dangerSurface
  },
  urgentText: {
    ...theme.typography.label,
    flex: 1,
    color: theme.colors.onDanger
  }
}));
