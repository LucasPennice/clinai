import { memo } from 'react';
import { AiImageInterpretationStatus } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { CARD_MIN_WIDTH } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisLayout';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';
import type { InterpretationCardProps } from '@mobile/features/DoctorAiAnalysis/_Types/InterpretationCardProps';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');
const { interpretation: copy } = doctorAiAnalysis;

function InterpretationCardComponent(props: InterpretationCardProps) {
  const { interpretation, lowConcordanceNotice } = props;
  const isCompleted = interpretation.status === AiImageInterpretationStatus.Completed;

  return (
    <Box
      testID={DoctorAiAnalysisTestId.InterpretationCard}
      style={[styles.card, isCompleted && styles.highlighted]}
    >
      <Box style={styles.heading}>
        <Text style={styles.label}>{copy.label}</Text>
        <Text style={styles.disclaimer}>{copy.disclaimer}</Text>
      </Box>
      {isCompleted && lowConcordanceNotice && (
        <Box testID={DoctorAiAnalysisTestId.LowConcordanceNotice} style={styles.notice}>
          <Icon name={IconName.Alert} color="onWarning" size={18} />
          <Text style={styles.noticeText}>
            {replaceTranslation(doctorAiAnalysis.lowConcordance, [
              String(lowConcordanceNotice.doesNotMatchPercentage)
            ])}
          </Text>
        </Box>
      )}
      {isCompleted && <Text style={styles.body}>{interpretation.interpretation}</Text>}
      {interpretation.status === AiImageInterpretationStatus.Pending && (
        <Text testID={DoctorAiAnalysisTestId.InterpretationProcessing} style={styles.muted}>
          {copy.processing}
        </Text>
      )}
      {!isCompleted && interpretation.status !== AiImageInterpretationStatus.Pending && (
        <Text testID={DoctorAiAnalysisTestId.InterpretationFailed} style={styles.muted}>
          {copy.failed}
        </Text>
      )}
    </Box>
  );
}

export const InterpretationCard = memo(InterpretationCardComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: CARD_MIN_WIDTH,
    minWidth: 0,
    gap: 12,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  label: {
    ...theme.typography.caption,
    fontFamily: theme.typography.label.fontFamily,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: theme.colors.textMuted
  },
  body: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  muted: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  highlighted: {
    borderWidth: 2,
    borderColor: theme.colors.accent
  },
  heading: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  disclaimer: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.warningSurface
  },
  noticeText: {
    ...theme.typography.body,
    flexShrink: 1,
    color: theme.colors.onWarning
  }
}));
