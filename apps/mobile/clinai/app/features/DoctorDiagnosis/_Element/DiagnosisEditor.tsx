import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import {
  FORM_MIN_WIDTH,
  NOTE_INPUT_HEIGHT
} from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisLayout';
import { DoctorDiagnosisTestId } from '@mobile/features/DoctorDiagnosis/_Constants/doctorDiagnosisTestIds';
import { useDiagnosisForm } from '@mobile/features/DoctorDiagnosis/_Hooks/useDiagnosisForm';
import { useDiagnosisSubmit } from '@mobile/features/DoctorDiagnosis/_Hooks/useDiagnosisSubmit';
import { useUnsavedChangesReport } from '@mobile/features/DoctorDiagnosis/_Hooks/useUnsavedChangesReport';
import type { DiagnosisEditorProps } from '@mobile/features/DoctorDiagnosis/_Types/DiagnosisEditorProps';
import { isMissingChestXrayFindings } from '@mobile/features/DoctorDiagnosis/_Utils/isMissingChestXrayFindings';
import { DiagnosisDialog } from './DiagnosisDialog';
import { FindingField } from './FindingField';
import { Icd10Field } from './Icd10Field';
import { DiagnosisTextInput } from './DiagnosisTextInput';

const { doctorDiagnosis } = getTranslations('doctorDiagnosis');
const { confirmDialog, leaveDialog } = doctorDiagnosis;

function DiagnosisEditorComponent(props: DiagnosisEditorProps) {
  const { appointmentId, saved, studies, leaveGuard, onSealed } = props;
  const form = useDiagnosisForm(saved);
  const submit = useDiagnosisSubmit({
    appointmentId,
    values: form.values,
    needsSave: form.isDirty || !saved,
    onSealed
  });
  useUnsavedChangesReport(form.isDirty && !submit.isSubmitting, leaveGuard.onUnsavedChangesChange);
  const canSubmit = form.values.code !== null && !submit.isSubmitting;
  const editable = !submit.isSubmitting;

  return (
    <Box testID={DoctorDiagnosisTestId.Form} style={styles.card}>
      <Icd10Field
        query={form.values.codeQuery}
        selected={form.values.code}
        editable={editable}
        onChangeQuery={form.changeCodeQuery}
        onPick={form.pickCode}
      />
      <Box style={styles.field}>
        <Text style={styles.label}>{doctorDiagnosis.note.label}</Text>
        <DiagnosisTextInput
          testID={DoctorDiagnosisTestId.NoteInput}
          accessibilityLabel={doctorDiagnosis.note.label}
          placeholder={doctorDiagnosis.note.placeholder}
          value={form.values.note}
          onChangeText={form.changeNote}
          editable={editable}
          multiline
          style={styles.note}
        />
      </Box>
      {studies.length > 0 && (
        <Box style={styles.field}>
          <Text style={styles.section}>{doctorDiagnosis.findings.title}</Text>
          {studies.map((study) => (
            <FindingField
              key={study.id}
              study={study}
              value={form.values.findings[study.id] ?? ''}
              editable={editable}
              onChange={form.changeFinding}
            />
          ))}
        </Box>
      )}
      {submit.errorMessage && (
        <Text testID={DoctorDiagnosisTestId.SubmitError} style={styles.error}>
          {submit.errorMessage}
        </Text>
      )}
      <Box style={styles.actions}>
        {submit.wasSaved && !form.isDirty && (
          <Text testID={DoctorDiagnosisTestId.DraftSaved} style={styles.saved}>
            {doctorDiagnosis.draftSaved}
          </Text>
        )}
        <Button
          testID={DoctorDiagnosisTestId.SaveDraft}
          accessibilityLabel={doctorDiagnosis.saveDraft}
          disabled={!canSubmit || !form.isDirty}
          onPress={submit.save}
          style={[styles.secondary, (!canSubmit || !form.isDirty) && styles.disabled]}
        >
          <Text style={styles.secondaryLabel}>{doctorDiagnosis.saveDraft}</Text>
        </Button>
        <Button
          testID={DoctorDiagnosisTestId.Confirm}
          accessibilityLabel={doctorDiagnosis.confirm}
          disabled={!canSubmit}
          onPress={submit.askConfirmation}
          style={[styles.primary, !canSubmit && styles.disabled]}
        >
          <Text style={styles.primaryLabel}>{doctorDiagnosis.confirm}</Text>
        </Button>
      </Box>
      <Text style={styles.hint}>{doctorDiagnosis.sealHint}</Text>
      {submit.isConfirming && (
        <DiagnosisDialog
          testID={DoctorDiagnosisTestId.ConfirmDialog}
          title={confirmDialog.title}
          message={confirmDialog.message}
          warning={
            isMissingChestXrayFindings(studies, form.values.findings)
              ? confirmDialog.missingChestXrayFindings
              : null
          }
          cancelLabel={confirmDialog.cancel}
          cancelTestID={DoctorDiagnosisTestId.ConfirmCancel}
          acceptLabel={confirmDialog.accept}
          acceptTestID={DoctorDiagnosisTestId.ConfirmAccept}
          onCancel={submit.cancelConfirmation}
          onAccept={submit.confirm}
        />
      )}
      {leaveGuard.isAskingToLeave && (
        <DiagnosisDialog
          testID={DoctorDiagnosisTestId.LeaveDialog}
          title={leaveDialog.title}
          message={leaveDialog.message}
          warning={null}
          cancelLabel={leaveDialog.stay}
          cancelTestID={DoctorDiagnosisTestId.LeaveStay}
          acceptLabel={leaveDialog.leave}
          acceptTestID={DoctorDiagnosisTestId.LeaveDiscard}
          onCancel={leaveGuard.onStay}
          onAccept={leaveGuard.onLeave}
        />
      )}
    </Box>
  );
}

export const DiagnosisEditor = memo(DiagnosisEditorComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    flexGrow: 2,
    flexShrink: 1,
    flexBasis: FORM_MIN_WIDTH,
    minWidth: 0,
    gap: 20,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  field: {
    gap: theme.spacing.sm
  },
  label: {
    ...theme.typography.body,
    fontFamily: theme.typography.label.fontFamily,
    color: theme.colors.text
  },
  section: {
    ...theme.typography.title,
    fontSize: 20,
    lineHeight: 26,
    color: theme.colors.text
  },
  note: {
    ...theme.typography.body,
    minHeight: NOTE_INPUT_HEIGHT,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
    textAlignVertical: 'top'
  },
  error: {
    ...theme.typography.body,
    paddingVertical: 12,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.dangerSurface,
    color: theme.colors.onDanger
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12
  },
  saved: {
    ...theme.typography.caption,
    color: theme.colors.onSuccess
  },
  secondary: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center'
  },
  secondaryLabel: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.text
  },
  primary: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  primaryLabel: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.onPrimary
  },
  disabled: {
    opacity: 0.5
  },
  hint: {
    ...theme.typography.caption,
    color: theme.colors.textMuted,
    textAlign: 'right'
  }
}));
