import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { StyleSheet } from 'react-native-unistyles';
import { DoctorAiAnalysisTestId } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisTestIds';
import type { ComparisonPanelProps } from '@mobile/features/DoctorAiAnalysis/_Types/ComparisonPanelProps';
import { ComparisonColumn } from './ComparisonColumn';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');
const { comparison: copy } = doctorAiAnalysis;

function ComparisonPanelComponent(props: ComparisonPanelProps) {
  const { content } = props;

  return (
    <Box testID={DoctorAiAnalysisTestId.Comparison} style={styles.panel}>
      <ComparisonColumn
        title={copy.matches}
        icon={IconName.Check}
        iconColor="primary"
        items={content.matches}
      />
      <ComparisonColumn
        title={copy.differences}
        icon={IconName.Alert}
        iconColor="onWarning"
        items={content.differences}
      />
      <ComparisonColumn
        title={copy.additionalAiHypotheses}
        icon={IconName.Sparkles}
        iconColor="accent"
        items={content.additionalAiHypotheses}
      />
    </Box>
  );
}

export const ComparisonPanel = memo(ComparisonPanelComponent);

const styles = StyleSheet.create((theme) => ({
  panel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 20,
    padding: theme.spacing.lg,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.surface,
    ...theme.shadow.light
  }
}));
