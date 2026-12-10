import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';
import type { RecordedEvaluationProps } from '@mobile/features/DoctorAiAnalysis/_Types/RecordedEvaluationProps';
import { formatEvaluatedAt } from '@mobile/features/DoctorAiAnalysis/_Utils/formatEvaluatedAt';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');
const { rating: copy } = doctorAiAnalysis;

function RecordedEvaluationComponent(props: RecordedEvaluationProps) {
  const { evaluation, onDone } = props;

  return (
    <Box testID={DoctorAiAnalysisTestId.RecordedEvaluation} style={styles.section}>
      <Text style={styles.question}>{copy.question}</Text>
      <Box style={styles.stamp}>
        <Icon name={IconName.Lock} color="onSuccess" size={18} />
        <Box style={styles.stampTexts}>
          <Text style={styles.stampRating}>{copy[evaluation.rating]}</Text>
          <Text style={styles.stampHint}>{formatEvaluatedAt(evaluation.evaluatedAt)}</Text>
        </Box>
      </Box>
      <Text style={styles.commentLabel}>{copy.recordedCommentLabel}</Text>
      <Text style={evaluation.comment ? styles.comment : styles.empty}>
        {evaluation.comment ?? copy.noComment}
      </Text>
      <Button
        testID={DoctorAiAnalysisTestId.BackToAgenda}
        accessibilityLabel={copy.backToAgenda}
        onPress={onDone}
        style={styles.primary}
      >
        <Text style={styles.primaryLabel}>{copy.backToAgenda}</Text>
      </Button>
    </Box>
  );
}

export const RecordedEvaluation = memo(RecordedEvaluationComponent);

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
  stamp: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.successSurface
  },
  stampTexts: {
    flexShrink: 1,
    gap: 2
  },
  stampRating: {
    ...theme.typography.label,
    fontSize: 16,
    color: theme.colors.onSuccess
  },
  stampHint: {
    ...theme.typography.caption,
    color: theme.colors.onSuccess
  },
  commentLabel: {
    ...theme.typography.label,
    color: theme.colors.textMuted
  },
  comment: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  empty: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));
