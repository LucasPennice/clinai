import { memo } from 'react';
import { TextInput } from 'react-native';
import { MAX_ANSWER_TEXT_LENGTH } from '@clinai/api';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { StyleSheet } from 'react-native-unistyles';
import {
  COMPOSER_ICON_SIZE,
  CONTROL_SIZE
} from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import type { ComposerProps } from '@mobile/features/PatientConversation/_Types/ComposerProps';

const { conversation } = getTranslations('conversation');

function ComposerComponent(props: ComposerProps) {
  const { text, isEnabled, canSend, onChangeText, onSend, onAttach } = props;
  const sendStyles = styles.useVariants({ canSend });

  return (
    <Content style={styles.row}>
      <Button
        testID={PatientConversationTestId.AttachButton}
        accessibilityLabel={conversation.attach}
        onPress={onAttach}
        style={styles.attach}
      >
        <Icon name={IconName.Paperclip} color="textMuted" size={COMPOSER_ICON_SIZE} />
      </Button>
      <TextInput
        testID={PatientConversationTestId.Input}
        nativeID={PatientConversationTestId.Input}
        accessibilityLabel={conversation.inputLabel}
        value={text}
        onChangeText={onChangeText}
        onSubmitEditing={onSend}
        editable={isEnabled}
        maxLength={MAX_ANSWER_TEXT_LENGTH}
        placeholder={isEnabled ? conversation.inputPlaceholder : conversation.inputDisabled}
        returnKeyType="send"
        style={styles.input}
      />
      <Button
        testID={PatientConversationTestId.SendButton}
        accessibilityLabel={conversation.send}
        disabled={!canSend}
        onPress={onSend}
        style={sendStyles.send}
      >
        <Icon name={IconName.Send} color="onPrimary" size={COMPOSER_ICON_SIZE} />
      </Button>
    </Content>
  );
}

export const Composer = memo(ComposerComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  attach: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.surfaceMuted
  },
  input: {
    ...theme.typography.body,
    flex: 1,
    height: CONTROL_SIZE,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text
  },
  send: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.pill,
    backgroundColor: theme.colors.primary,
    variants: {
      canSend: {
        true: { opacity: 1 },
        false: { opacity: 0.4 }
      }
    }
  }
}));
