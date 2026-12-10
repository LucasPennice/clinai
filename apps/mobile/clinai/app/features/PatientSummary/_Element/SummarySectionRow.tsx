import { memo } from 'react';
import { TextInput } from 'react-native';
import { MAX_SUMMARY_CORRECTION_TEXT_LENGTH } from '@clinai/api';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Content } from '@clinai/mobile-shared/components/Layout/Public/Content';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import {
  CORRECTION_INPUT_MIN_HEIGHT,
  HEADER_CONTROL_SIZE
} from '@mobile/features/PatientSummary/_Constants/patientSummaryLayout';
import { PatientSummaryTestId } from '@mobile/features/PatientSummary/_Constants/patientSummaryTestIds';
import type { SummarySectionRowProps } from '@mobile/features/PatientSummary/_Types/SummarySectionRowProps';

const { summary } = getTranslations('summary');

function SummarySectionRowComponent(props: SummarySectionRowProps) {
  const {
    section,
    label,
    text,
    draft,
    canCorrect,
    isEditable,
    onCorrect,
    onChangeDraft,
    onCancel
  } = props;
  const isEditing = draft !== undefined;
  const correctStyles = styles.useVariants({ canCorrect });

  return (
    <Content testID={`${PatientSummaryTestId.Section}-${section}`} style={styles.row}>
      <Content style={styles.line}>
        <Content style={styles.texts}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.text}>{text}</Text>
        </Content>
        {isEditable && !isEditing && (
          <Button
            testID={`${PatientSummaryTestId.CorrectButton}-${section}`}
            accessibilityLabel={`${summary.correct} ${label}`}
            disabled={!canCorrect}
            onPress={() => onCorrect(section)}
            style={styles.action}
          >
            <Text style={correctStyles.actionLabel}>{summary.correct}</Text>
          </Button>
        )}
        {isEditing && (
          <Button
            testID={`${PatientSummaryTestId.CancelCorrectionButton}-${section}`}
            onPress={() => onCancel(section)}
            style={styles.action}
          >
            <Text style={styles.cancelLabel}>{summary.cancelCorrection}</Text>
          </Button>
        )}
      </Content>
      {isEditing && (
        <TextInput
          testID={`${PatientSummaryTestId.CorrectionInput}-${section}`}
          nativeID={`${PatientSummaryTestId.CorrectionInput}-${section}`}
          accessibilityLabel={replaceTranslation(summary.correctionLabel, [label])}
          value={draft}
          onChangeText={(value) => onChangeDraft(section, value)}
          maxLength={MAX_SUMMARY_CORRECTION_TEXT_LENGTH}
          placeholder={summary.correctionPlaceholder}
          multiline
          autoFocus
          style={styles.input}
        />
      )}
    </Content>
  );
}

export const SummarySectionRow = memo(SummarySectionRowComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    paddingVertical: theme.spacing.md - 4,
    gap: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  texts: {
    flex: 1,
    gap: 2
  },
  label: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  text: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  action: {
    minHeight: HEADER_CONTROL_SIZE,
    justifyContent: 'center'
  },
  actionLabel: {
    ...theme.typography.label,
    color: theme.colors.primary,
    variants: {
      canCorrect: {
        true: { opacity: 1 },
        false: { opacity: 0.4 }
      }
    }
  },
  cancelLabel: {
    ...theme.typography.label,
    color: theme.colors.textMuted
  },
  input: {
    ...theme.typography.body,
    minHeight: CORRECTION_INPUT_MIN_HEIGHT,
    padding: theme.spacing.sm + 4,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
    textAlignVertical: 'top'
  }
}));
