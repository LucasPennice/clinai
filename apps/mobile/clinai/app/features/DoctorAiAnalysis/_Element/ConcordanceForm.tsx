import { memo } from 'react';
import { MAX_CONCORDANCE_COMMENT_LENGTH } from '@clinai/api';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import {
  COMMENT_INPUT_HEIGHT,
  RATING_OPTIONS
} from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisLayout';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';
import { useConcordanceForm } from '@mobile/features/DoctorAiAnalysis/_Hooks/useConcordanceForm';
import type { ConcordanceFormProps } from '@mobile/features/DoctorAiAnalysis/_Types/ConcordanceFormProps';
import { AnalysisTextInput } from './AnalysisTextInput';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');
const { rating: copy } = doctorAiAnalysis;

function ConcordanceFormComponent(props: ConcordanceFormProps) {
  const { isLastToRate } = props;
  const form = useConcordanceForm(props);
  const saveLabel = isLastToRate ? copy.saveAndFinish : copy.saveAndNext;

  return (
    <Box testID={DoctorAiAnalysisTestId.RatingForm} style={styles.section}>
      <Text style={styles.question}>{copy.question}</Text>
      <Box style={styles.options}>
        {RATING_OPTIONS.map((option) => {
          const isSelected = form.rating === option;

          return (
            <Button
              key={option}
              testID={`${DoctorAiAnalysisTestId.RatingOption}-${option}`}
              accessibilityLabel={copy[option]}
              isSelected={isSelected}
              onPress={() => form.setRating(option)}
              style={[styles.option, isSelected && styles.optionSelected]}
            >
              <Box style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected && <Box style={styles.radioDot} />}
              </Box>
              <Text style={isSelected ? styles.optionLabelSelected : styles.optionLabel}>
                {copy[option]}
              </Text>
            </Button>
          );
        })}
      </Box>
      <Text style={styles.commentLabel}>{copy.commentLabel}</Text>
      <AnalysisTextInput
        testID={DoctorAiAnalysisTestId.CommentInput}
        nativeID={DoctorAiAnalysisTestId.CommentInput}
        accessibilityLabel={copy.commentLabel}
        placeholder={copy.commentPlaceholder}
        value={form.comment}
        onChangeText={form.setComment}
        maxLength={MAX_CONCORDANCE_COMMENT_LENGTH}
        multiline
        style={styles.input}
      />
      {form.hasSaveError && (
        <Text testID={DoctorAiAnalysisTestId.SaveError} style={styles.error}>
          {copy.saveError}
        </Text>
      )}
      <Button
        testID={DoctorAiAnalysisTestId.Save}
        accessibilityLabel={saveLabel}
        disabled={!form.rating || form.isSaving}
        onPress={form.save}
        style={[styles.primary, (!form.rating || form.isSaving) && styles.disabled]}
      >
        <Text style={styles.primaryLabel}>{saveLabel}</Text>
      </Button>
    </Box>
  );
}

export const ConcordanceForm = memo(ConcordanceFormComponent);

const styles = StyleSheet.create((theme) => ({
  section: {
    gap: 14,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  question: {
    ...theme.typography.label,
    fontSize: 18,
    color: theme.colors.text
  },
  primary: {
    alignSelf: 'flex-end',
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
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  option: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.borderStrong,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  optionSelected: {
    borderWidth: 2,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primarySurface
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: theme.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center'
  },
  radioSelected: {
    borderColor: theme.colors.primary
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary
  },
  optionLabel: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  optionLabelSelected: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.text
  },
  commentLabel: {
    ...theme.typography.label,
    color: theme.colors.text
  },
  input: {
    ...theme.typography.body,
    minHeight: COMMENT_INPUT_HEIGHT,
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
    color: theme.colors.danger
  },
  disabled: {
    opacity: 0.5
  }
}));
