import { PreConsultationSummaryStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { memo } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { useSafeAreaInsets } from '@clinai/mobile-shared/components/SafeArea/Public/useSafeAreaInsets';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { useSummaryQuery } from '@mobile/data/api/preConsultations/useSummaryQuery';
import { SUMMARY_MAX_WIDTH } from '@mobile/features/PatientSummary/_Constants/patientSummaryLayout';
import { PatientSummaryTestId } from '@mobile/features/PatientSummary/_Constants/patientSummaryTestIds';
import { SUMMARY_NOTICE_DISPLAY } from '@mobile/features/PatientSummary/_Constants/summaryNoticeDisplay';
import { SUMMARY_SECTIONS } from '@mobile/features/PatientSummary/_Constants/summarySections';
import { StudiesRow } from '@mobile/features/PatientSummary/_Element/StudiesRow';
import { SummaryFooter } from '@mobile/features/PatientSummary/_Element/SummaryFooter';
import { SummaryHeader } from '@mobile/features/PatientSummary/_Element/SummaryHeader';
import { SummaryNotice } from '@mobile/features/PatientSummary/_Element/SummaryNotice';
import { SummarySectionRow } from '@mobile/features/PatientSummary/_Element/SummarySectionRow';
import { useCorrectionDrafts } from '@mobile/features/PatientSummary/_Hooks/useCorrectionDrafts';
import { useSummaryActions } from '@mobile/features/PatientSummary/_Hooks/useSummaryActions';
import { getRemainingCorrectionsLabel } from '@mobile/features/PatientSummary/_Utils/getRemainingCorrectionsLabel';
import { getSummaryNotices } from '@mobile/features/PatientSummary/_Utils/getSummaryNotices';
import type { PatientSummaryProps } from './types';

const { summary: copy } = getTranslations('summary');

function PatientSummaryComponent(props: PatientSummaryProps) {
  const { preConsultationId, onBack, onChangeStudies, onConfirmed } = props;
  const insets = useSafeAreaInsets();
  const { summary, isError } = useSummaryQuery(preConsultationId);
  const drafts = useCorrectionDrafts();
  const actions = useSummaryActions({
    preConsultationId,
    onApplied: drafts.clear,
    onConfirmed
  });

  const content = summary?.plainLanguageContent ?? null;
  const isEditable =
    summary?.status === PreConsultationSummaryStatus.Ready &&
    summary.confirmedAt === null &&
    !summary.isClosed;
  const canCorrect = isEditable && summary.remainingCorrections > 0 && !actions.isPending;
  const notices = summary ? getSummaryNotices(summary) : [];

  return (
    <Container testID={PatientSummaryTestId.Screen} style={styles.screen}>
      <SummaryHeader onBack={onBack} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.body}
      >
        <Content style={styles.body}>
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll}>
            <Content style={styles.column}>
              {content && (
                <>
                  <Text variant={TextVariant.Title} style={styles.title}>
                    {copy.title}
                  </Text>
                  <Text style={styles.muted}>{copy.aiNotice}</Text>
                </>
              )}
              {notices.map((notice) => (
                <SummaryNotice
                  key={notice}
                  message={SUMMARY_NOTICE_DISPLAY[notice].message}
                  testID={SUMMARY_NOTICE_DISPLAY[notice].testID}
                />
              ))}
              {isError && (
                <SummaryNotice message={copy.loadError} testID={PatientSummaryTestId.Error} />
              )}
              {actions.errorMessage && (
                <SummaryNotice message={actions.errorMessage} testID={PatientSummaryTestId.Error} />
              )}
              {summary && content && (
                <Content style={styles.card}>
                  {SUMMARY_SECTIONS.map(({ section, label }) => (
                    <SummarySectionRow
                      key={section}
                      section={section}
                      label={label}
                      text={content[section]}
                      draft={drafts.drafts[section]}
                      canCorrect={canCorrect}
                      isEditable={isEditable}
                      onCorrect={drafts.open}
                      onChangeDraft={drafts.change}
                      onCancel={drafts.cancel}
                    />
                  ))}
                  <StudiesRow
                    studies={summary.attachedStudies}
                    isEditable={isEditable}
                    onChange={onChangeStudies}
                  />
                </Content>
              )}
              {isEditable && (
                <Text
                  testID={
                    summary.remainingCorrections > 0
                      ? PatientSummaryTestId.RemainingCorrections
                      : PatientSummaryTestId.NoCorrectionsLeft
                  }
                  style={styles.muted}
                >
                  {summary.remainingCorrections > 0
                    ? getRemainingCorrectionsLabel(summary.remainingCorrections)
                    : copy.noCorrectionsLeft}
                </Text>
              )}
            </Content>
          </ScrollView>
        </Content>
        {isEditable && (
          <Content style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
            <Content style={styles.column}>
              <SummaryFooter
                doctorName={summary.doctorName}
                hasDrafts={drafts.corrections.length > 0}
                isPending={actions.isPending}
                onApply={() => actions.apply(drafts.corrections)}
                onConfirm={actions.confirm}
              />
            </Content>
          </Content>
        )}
      </KeyboardAvoidingView>
    </Container>
  );
}

export const PatientSummary = memo(PatientSummaryComponent);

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
  scrollView: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  },
  scroll: {
    padding: theme.spacing.screen
  },
  column: {
    width: '100%',
    maxWidth: SUMMARY_MAX_WIDTH,
    alignSelf: 'center',
    gap: theme.spacing.md - 2
  },
  title: {
    color: theme.colors.text
  },
  muted: {
    ...theme.typography.body,
    fontSize: 14,
    lineHeight: 20,
    color: theme.colors.textMuted
  },
  card: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  footer: {
    paddingHorizontal: theme.spacing.screen,
    paddingTop: theme.spacing.md - 4,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface
  }
}));
