import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { COMPARISON_COLUMN_MIN_WIDTH } from '@mobile/features/DoctorAiAnalysis/_Constants/doctorAiAnalysisLayout';
import type { ComparisonColumnProps } from '@mobile/features/DoctorAiAnalysis/_Types/ComparisonColumnProps';

const { doctorAiAnalysis } = getTranslations('doctorAiAnalysis');

function ComparisonColumnComponent(props: ComparisonColumnProps) {
  const { title, icon, iconColor, items } = props;

  return (
    <Box style={styles.column}>
      <Box style={styles.heading}>
        <Icon name={icon} color={iconColor} size={18} />
        <Text style={styles.title}>{title}</Text>
      </Box>
      {items.length === 0 ? (
        <Text style={styles.empty}>{doctorAiAnalysis.comparison.none}</Text>
      ) : (
        items.map((item) => (
          <Text key={item} style={styles.item}>
            {item}
          </Text>
        ))
      )}
    </Box>
  );
}

export const ComparisonColumn = memo(ComparisonColumnComponent);

const styles = StyleSheet.create((theme) => ({
  column: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: COMPARISON_COLUMN_MIN_WIDTH,
    minWidth: 0,
    gap: theme.spacing.sm
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  title: {
    ...theme.typography.label,
    fontSize: 18,
    color: theme.colors.text
  },
  item: {
    ...theme.typography.body,
    color: theme.colors.text
  },
  empty: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));
