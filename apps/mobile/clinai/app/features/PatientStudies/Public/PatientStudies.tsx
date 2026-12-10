import { MAX_STUDIES_PER_PRE_CONSULTATION } from '@clinai/config';
import { getTranslations } from '@clinai/i18n';
import { memo } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Container } from '@clinai/mobile-shared/components/Container/Public/Container';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { useSafeAreaInsets } from '@clinai/mobile-shared/components/SafeArea/Public/useSafeAreaInsets';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { TextField } from '@clinai/mobile-shared/components/TextField/Public/TextField';
import { StyleSheet } from 'react-native-unistyles';
import { useStudiesQuery } from '@mobile/data/api/studies/useStudiesQuery';
import { STUDIES_MAX_WIDTH } from '@mobile/features/PatientStudies/_Constants/patientStudiesLayout';
import { PatientStudiesTestId } from '@mobile/features/PatientStudies/_Constants/patientStudiesTestIds';
import { AttachedStudyRow } from '@mobile/features/PatientStudies/_Element/AttachedStudyRow';
import { PendingStudyRow } from '@mobile/features/PatientStudies/_Element/PendingStudyRow';
import { StudiesHeader } from '@mobile/features/PatientStudies/_Element/StudiesHeader';
import { StudiesNotice } from '@mobile/features/PatientStudies/_Element/StudiesNotice';
import { StudyPickArea } from '@mobile/features/PatientStudies/_Element/StudyPickArea';
import { StudySourceMenu } from '@mobile/features/PatientStudies/_Element/StudySourceMenu';
import { StudyTypeSelector } from '@mobile/features/PatientStudies/_Element/StudyTypeSelector';
import { useNextStudyDraft } from '@mobile/features/PatientStudies/_Hooks/useNextStudyDraft';
import { useStudyRemoval } from '@mobile/features/PatientStudies/_Hooks/useStudyRemoval';
import { useStudyUpload } from '@mobile/features/PatientStudies/_Hooks/useStudyUpload';
import type { PatientStudiesProps } from './types';

const { studies: copy } = getTranslations('studies');

function PatientStudiesComponent(props: PatientStudiesProps) {
  const { preConsultationId, onDone } = props;
  const insets = useSafeAreaInsets();
  const { studies, isError } = useStudiesQuery(preConsultationId);
  const draft = useNextStudyDraft();
  const upload = useStudyUpload({
    preConsultationId,
    type: draft.type,
    studyDate: draft.studyDate,
    dateError: draft.dateError
  });
  const removal = useStudyRemoval(preConsultationId, upload.showError);

  const attached = studies ?? [];
  const isBusy = upload.pending !== null || removal.isRemoving;
  const isAtLimit = attached.length >= MAX_STUDIES_PER_PRE_CONSULTATION;

  return (
    <Container testID={PatientStudiesTestId.Screen} style={styles.screen}>
      <StudiesHeader onBack={onDone} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.body}
      >
        <Content style={styles.body}>
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.scroll}>
            <Content style={styles.column}>
              <Text variant={TextVariant.Title} style={styles.title}>
                {copy.title}
              </Text>
              <Text style={styles.intro}>{copy.intro}</Text>
              {upload.errorMessage && (
                <StudiesNotice message={upload.errorMessage} testID={PatientStudiesTestId.Error} />
              )}
              {isError && (
                <StudiesNotice message={copy.loadError} testID={PatientStudiesTestId.Error} />
              )}
              {isAtLimit ? (
                <Text testID={PatientStudiesTestId.LimitReached} style={styles.intro}>
                  {copy.limitReached}
                </Text>
              ) : upload.isChoosingSource ? (
                <StudySourceMenu onPick={upload.pickFrom} onCancel={upload.cancelPick} />
              ) : (
                <StudyPickArea disabled={isBusy} onPress={upload.requestPick} />
              )}
              {(attached.length > 0 || upload.pending) && (
                <Content style={styles.section}>
                  <Text style={styles.sectionLabel}>{copy.attached}</Text>
                  {attached.map((study) => (
                    <AttachedStudyRow
                      key={study.id}
                      study={study}
                      canRemove={!isBusy}
                      isConfirmingRemoval={removal.confirmingId === study.id}
                      isRemoving={removal.isRemoving}
                      onAskRemoval={removal.ask}
                      onKeep={removal.keep}
                      onConfirmRemoval={removal.confirm}
                    />
                  ))}
                  {upload.pending && <PendingStudyRow pending={upload.pending} />}
                </Content>
              )}
              {!isAtLimit && (
                <>
                  <StudyTypeSelector value={draft.type} onChange={draft.setType} />
                  <TextField
                    label={copy.dateLabel}
                    value={draft.dateInput}
                    onChangeText={draft.changeDate}
                    keyboardType="number-pad"
                    testID={PatientStudiesTestId.DateInput}
                  />
                </>
              )}
            </Content>
          </ScrollView>
        </Content>
        <Content style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Content style={styles.column}>
            <Button
              testID={PatientStudiesTestId.DoneButton}
              disabled={upload.pending !== null}
              onPress={onDone}
              style={styles.done}
            >
              <Text style={styles.doneLabel}>{copy.done}</Text>
            </Button>
          </Content>
        </Content>
      </KeyboardAvoidingView>
    </Container>
  );
}

export const PatientStudies = memo(PatientStudiesComponent);

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    minHeight: 0,
    backgroundColor: theme.colors.surface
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
    paddingHorizontal: theme.spacing.screen,
    paddingVertical: theme.spacing.lg
  },
  column: {
    width: '100%',
    maxWidth: STUDIES_MAX_WIDTH,
    alignSelf: 'center',
    gap: theme.spacing.md + 2
  },
  title: {
    color: theme.colors.text
  },
  intro: {
    ...theme.typography.body,
    fontSize: 15,
    lineHeight: 22,
    color: theme.colors.textMuted
  },
  section: {
    gap: theme.spacing.md - 6
  },
  sectionLabel: {
    ...theme.typography.label,
    fontSize: 13,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: theme.colors.textMuted
  },
  footer: {
    paddingHorizontal: theme.spacing.screen,
    paddingTop: theme.spacing.md - 4,
    backgroundColor: theme.colors.surface
  },
  done: {
    height: theme.sizes.control,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary
  },
  doneLabel: {
    ...theme.typography.button,
    color: theme.colors.onPrimary
  }
}));
