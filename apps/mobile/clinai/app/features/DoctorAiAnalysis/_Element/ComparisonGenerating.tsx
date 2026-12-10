import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');

function ComparisonGeneratingComponent() {
  return (
    <Box style={styles.panel}>
      <Text testID={DoctorAiAnalysisTestId.ComparisonGenerating} style={styles.muted}>
        {doctorAiAnalysis.comparison.generating}
      </Text>
    </Box>
  );
}

export const ComparisonGenerating = memo(ComparisonGeneratingComponent);

const styles = StyleSheet.create((theme) => ({
  panel: {
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  },
  muted: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));
