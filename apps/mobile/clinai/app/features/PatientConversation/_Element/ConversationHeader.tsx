import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { useSafeAreaInsets } from '@clinai/mobile-shared/components/SafeArea/Public/useSafeAreaInsets';
import { StatusBar } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBar';
import { StatusBarStyle } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBarStyle';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import {
  CONTROL_SIZE,
  CONVERSATION_MAX_WIDTH,
  PROGRESS_BAR_HEIGHT
} from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import type { ConversationHeaderProps } from '@mobile/features/PatientConversation/_Types/ConversationHeaderProps';
import { getProgressStep } from '@mobile/features/PatientConversation/_Utils/getProgressStep';

const { conversation } = getTranslations('conversation');

function ConversationHeaderComponent(props: ConversationHeaderProps) {
  const { title, progress, isFinished, onBack } = props;
  const insets = useSafeAreaInsets();
  const step = progress ? getProgressStep(progress, isFinished) : undefined;

  return (
    <Container style={[styles.header, { paddingTop: insets.top + 8 }]}>
      <StatusBar style={StatusBarStyle.Dark} />
      <Content style={styles.column}>
        <Content style={styles.row}>
          <Button
            testID={PatientConversationTestId.BackButton}
            accessibilityLabel={conversation.back}
            onPress={onBack}
            style={styles.back}
          >
            <Icon name={IconName.ChevronLeft} color="text" />
          </Button>
          <Content style={styles.titles}>
            <Text accessibilityRole="header" style={styles.title}>
              {title}
            </Text>
            <Text style={styles.subtitle}>{conversation.autosave}</Text>
          </Content>
        </Content>
        {step && (
          <Content style={styles.progress}>
            <Box style={styles.track}>
              <Box style={[styles.fill, { width: `${step.ratio * 100}%` }]} />
            </Box>
            <Text testID={PatientConversationTestId.Progress} style={styles.progressLabel}>
              {replaceTranslation(conversation.progress, [
                String(step.current),
                String(step.total)
              ])}
            </Text>
          </Content>
        )}
      </Content>
    </Container>
  );
}

export const ConversationHeader = memo(ConversationHeaderComponent);

const styles = StyleSheet.create((theme) => ({
  header: {
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    paddingHorizontal: theme.spacing.md - 4,
    paddingBottom: theme.spacing.md - 4,
    alignItems: 'center'
  },
  column: {
    width: '100%',
    maxWidth: CONVERSATION_MAX_WIDTH,
    gap: theme.spacing.sm
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  back: {
    width: CONTROL_SIZE,
    height: CONTROL_SIZE,
    alignItems: 'center',
    justifyContent: 'center'
  },
  titles: {
    flex: 1
  },
  title: {
    ...theme.typography.button,
    color: theme.colors.text
  },
  subtitle: {
    ...theme.typography.caption,
    fontSize: 13,
    color: theme.colors.textMuted
  },
  progress: {
    paddingHorizontal: theme.spacing.sm,
    gap: theme.spacing.xs
  },
  track: {
    height: PROGRESS_BAR_HEIGHT,
    borderRadius: PROGRESS_BAR_HEIGHT / 2,
    backgroundColor: theme.colors.border,
    overflow: 'hidden'
  },
  fill: {
    height: PROGRESS_BAR_HEIGHT,
    borderRadius: PROGRESS_BAR_HEIGHT / 2,
    backgroundColor: theme.colors.accent
  },
  progressLabel: {
    ...theme.typography.caption,
    fontSize: 12,
    color: theme.colors.textMuted
  }
}));
