import { memo } from 'react';
import { AnamnesisMessageSender } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { formatClinicTime } from '@mobile/data/utils/formatClinicTime';
import { ALARM_SOURCE_LABELS } from '@mobile/features/DoctorAppointment/_Constants/alarmSourceLabels';
import { CONVERSATION_SENDER_LABELS } from '@mobile/features/DoctorAppointment/_Constants/conversationSenderLabels';
import type { ConversationMessageProps } from '@mobile/features/DoctorAppointment/_Types/ConversationMessageProps';

const { doctorAppointment } = getTranslations('doctorAppointment');
const { conversation: copy } = doctorAppointment;

function ConversationMessageComponent(props: ConversationMessageProps) {
  const { message } = props;
  const isPatient = message.sender === AnamnesisMessageSender.Patient;

  const messageStyles = styles.useVariants({ isPatient });

  return (
    <Box style={messageStyles.message}>
      <Box style={styles.meta}>
        <Text style={styles.sender}>{CONVERSATION_SENDER_LABELS[message.sender]}</Text>
        {message.isAiGenerated && <Text style={styles.aiMark}>{copy.aiMark}</Text>}
        {message.alarmSource && (
          <Text style={styles.alarm}>
            {`${copy.alarm} · ${ALARM_SOURCE_LABELS[message.alarmSource]}`}
          </Text>
        )}
        <Text style={styles.time}>{formatClinicTime(message.sentAt)}</Text>
      </Box>
      <Text style={styles.text}>{message.text}</Text>
    </Box>
  );
}

export const ConversationMessage = memo(ConversationMessageComponent);

const styles = StyleSheet.create((theme) => ({
  message: {
    gap: theme.spacing.xs,
    padding: 12,
    borderRadius: theme.radius.md,
    variants: {
      isPatient: {
        true: {
          backgroundColor: theme.colors.primarySurface,
          marginLeft: theme.spacing.xl
        },
        false: {
          backgroundColor: theme.colors.surfaceMuted,
          marginRight: theme.spacing.xl
        }
      }
    }
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  sender: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.text
  },
  aiMark: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 11,
    lineHeight: 16,
    paddingHorizontal: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.neutralSurface,
    color: theme.colors.onNeutral
  },
  alarm: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 11,
    lineHeight: 16,
    paddingHorizontal: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.urgent,
    color: theme.colors.onUrgent
  },
  time: {
    fontFamily: theme.typography.caption.fontFamily,
    fontSize: 12,
    lineHeight: 16,
    color: theme.colors.textMuted
  },
  text: {
    ...theme.typography.caption,
    color: theme.colors.text
  }
}));
