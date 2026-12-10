import { PendingAiFollowUpStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { memo } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { useSafeAreaInsets } from '@clinai/mobile-shared/components/SafeArea/Public/useSafeAreaInsets';
import { StyleSheet } from 'react-native-unistyles';
import { useConversationQuery } from '@mobile/data/api/preConsultations/useConversationQuery';
import { useMyPreConsultationsQuery } from '@mobile/data/api/preConsultations/useMyPreConsultationsQuery';
import { CONVERSATION_MAX_WIDTH } from '@mobile/features/PatientConversation/_Constants/patientConversationLayout';
import { PatientConversationTestId } from '@mobile/features/PatientConversation/_Constants/patientConversationTestIds';
import { AnswerPanel } from '@mobile/features/PatientConversation/_Element/AnswerPanel';
import { ConversationHeader } from '@mobile/features/PatientConversation/_Element/ConversationHeader';
import { ConversationNotice } from '@mobile/features/PatientConversation/_Element/ConversationNotice';
import { FinishedActions } from '@mobile/features/PatientConversation/_Element/FinishedActions';
import { MessageBubble } from '@mobile/features/PatientConversation/_Element/MessageBubble';
import { PendingFollowUpCard } from '@mobile/features/PatientConversation/_Element/PendingFollowUpCard';
import { TypingIndicator } from '@mobile/features/PatientConversation/_Element/TypingIndicator';
import { useConversationActions } from '@mobile/features/PatientConversation/_Hooks/useConversationActions';
import { useFollowLatestMessage } from '@mobile/features/PatientConversation/_Hooks/useFollowLatestMessage';
import { getConversationTitle } from '@mobile/features/PatientConversation/_Utils/getConversationTitle';
import type { PatientConversationProps } from './types';

const { conversation: copy } = getTranslations('conversation');

function PatientConversationComponent(props: PatientConversationProps) {
  const { preConsultationId, onBack, onOpenStudies, onOpenSummary } = props;
  const insets = useSafeAreaInsets();
  const { messageList, scrollToLatest } = useFollowLatestMessage();
  const { conversation, isError } = useConversationQuery(preConsultationId);
  const { preConsultations } = useMyPreConsultationsQuery();
  const actions = useConversationActions({ preConsultationId });

  const specialtyName = preConsultations.find(({ id }) => id === preConsultationId)?.specialtyName;
  const pendingStatus = conversation?.pendingFollowUp?.status;
  const isTyping = actions.isAnswering || pendingStatus === PendingAiFollowUpStatus.Generating;
  const question = conversation?.currentQuestion ?? null;
  const canAnswer =
    conversation !== undefined && !conversation.isClosed && !conversation.isFinished;
  const questionKey = question
    ? `${question.kind}-${'followUpId' in question ? question.followUpId : question.nodeId}`
    : 'none';

  return (
    <Container testID={PatientConversationTestId.Screen} style={styles.screen}>
      <ConversationHeader
        title={getConversationTitle(specialtyName)}
        progress={conversation?.progress}
        isFinished={conversation?.isFinished ?? false}
        onBack={onBack}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.body}
      >
        <Content style={styles.messages}>
          <ScrollView
            ref={messageList}
            testID={PatientConversationTestId.Messages}
            style={styles.messageList}
            onContentSizeChange={scrollToLatest}
            onLayout={scrollToLatest}
            contentContainerStyle={styles.scroll}
          >
            <Content style={styles.column}>
              {conversation?.messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))}
              {isTyping && <TypingIndicator />}
              {pendingStatus === PendingAiFollowUpStatus.Failed && !conversation?.isClosed && (
                <PendingFollowUpCard
                  isPending={actions.isPending}
                  onRetry={actions.retry}
                  onSkip={actions.skip}
                />
              )}
              {isError && (
                <ConversationNotice
                  testID={PatientConversationTestId.Error}
                  message={copy.loadError}
                />
              )}
              {actions.errorMessage && (
                <ConversationNotice
                  testID={PatientConversationTestId.Error}
                  message={actions.errorMessage}
                />
              )}
              {conversation?.isClosed && (
                <ConversationNotice
                  testID={PatientConversationTestId.Closed}
                  message={copy.closed}
                />
              )}
            </Content>
          </ScrollView>
        </Content>
        {(canAnswer || conversation?.isFinished) && (
          <Content style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
            <Content style={styles.column}>
              {conversation?.isFinished ? (
                <FinishedActions onOpenSummary={onOpenSummary} />
              ) : (
                <AnswerPanel
                  key={questionKey}
                  question={question}
                  isPending={actions.isPending || isTyping}
                  onAnswer={actions.answer}
                  onAttach={onOpenStudies}
                />
              )}
            </Content>
          </Content>
        )}
      </KeyboardAvoidingView>
    </Container>
  );
}

export const PatientConversation = memo(PatientConversationComponent);

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    minHeight: 0,
    backgroundColor: theme.colors.background
  },
  body: {
    flex: 1,
    minHeight: 0
  },
  messages: {
    flex: 1
  },
  messageList: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  },
  scroll: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md + 2
  },
  column: {
    width: '100%',
    maxWidth: CONVERSATION_MAX_WIDTH,
    alignSelf: 'center',
    gap: theme.spacing.md - 4
  },
  footer: {
    paddingHorizontal: theme.spacing.md - 2,
    paddingTop: theme.spacing.md - 6,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface
  }
}));
