import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { Pressable, ScrollView } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { CONVERSATION_PANEL_WIDTH } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentLayout';
import { DoctorAppointmentTestId } from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentTestIds';
import type { ConversationPanelProps } from '@mobile/features/DoctorAppointment/_Types/ConversationPanelProps';
import { ConversationMessage } from './ConversationMessage';

const { doctorAppointment } = getTranslations('doctorAppointment');
const { conversation: copy } = doctorAppointment;

function ConversationPanelComponent(props: ConversationPanelProps) {
  const { conversation, isLoading, isError, onClose } = props;
  const messages = conversation?.messages ?? [];

  return (
    <Box style={styles.overlay}>
      <Pressable accessibilityLabel={copy.close} onPress={onClose} style={styles.scrim} />
      <Box testID={DoctorAppointmentTestId.ConversationPanel} style={styles.panel}>
        <Box style={styles.heading}>
          <Text style={styles.title}>{copy.title}</Text>
          <Button
            testID={DoctorAppointmentTestId.ConversationClose}
            accessibilityLabel={copy.close}
            onPress={onClose}
            style={styles.close}
          >
            <Icon name={IconName.Close} color="text" size={18} />
          </Button>
        </Box>
        <ScrollView contentContainerStyle={styles.messages}>
          {isLoading && <Text style={styles.message}>{copy.loading}</Text>}
          {isError && <Text style={styles.message}>{copy.loadError}</Text>}
          {conversation && messages.length === 0 && (
            <Text style={styles.message}>{copy.empty}</Text>
          )}
          {messages.map((message) => (
            <ConversationMessage key={message.id} message={message} />
          ))}
        </ScrollView>
      </Box>
    </Box>
  );
}

export const ConversationPanel = memo(ConversationPanelComponent);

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
    flexDirection: 'row',
    zIndex: 2
  },
  scrim: {
    flex: 1,
    backgroundColor: theme.colors.scrim
  },
  panel: {
    width: CONVERSATION_PANEL_WIDTH,
    maxWidth: '100%',
    backgroundColor: theme.colors.surface,
    ...theme.shadow.heavy
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border
  },
  title: {
    ...theme.typography.title,
    fontSize: 20,
    color: theme.colors.text
  },
  close: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceMuted
  },
  messages: {
    gap: theme.spacing.sm,
    padding: theme.spacing.lg
  },
  message: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  }
}));
