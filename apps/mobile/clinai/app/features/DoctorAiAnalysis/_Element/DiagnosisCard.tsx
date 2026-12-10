import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { CARD_MIN_WIDTH } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisLayout';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';
import type { DiagnosisCardProps } from '@mobile/features/DoctorAiAnalysis/_Types/DiagnosisCardProps';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');
const { diagnosis: copy } = doctorAiAnalysis;

function DiagnosisCardComponent(props: DiagnosisCardProps) {
  const { diagnosis, finding } = props;

  return (
    <Box testID={DoctorAiAnalysisTestId.DiagnosisCard} style={styles.card}>
      <Text style={styles.label}>{copy.label}</Text>
      <Text style={styles.code}>
        {replaceTranslation(copy.code, [diagnosis.icd10Code.code, diagnosis.icd10Code.description])}
      </Text>
      <Text style={finding ? styles.body : styles.muted}>{finding ?? copy.noFindings}</Text>
      {diagnosis.note && <Text style={styles.muted}>{diagnosis.note}</Text>}
    </Box>
  );
}

export const DiagnosisCard = memo(DiagnosisCardComponent);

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
  code: {
    ...theme.typography.title,
    fontSize: 20,
    color: theme.colors.text
  }
}));
