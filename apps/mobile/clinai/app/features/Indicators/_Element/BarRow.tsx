import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { StackedBar } from '@clinai/mobile-shared/components/StackedBar/Public/StackedBar';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { BAR_HEIGHT, BAR_RADIUS } from '@mobile/features/Indicators/_Constants/indicatorsLayout';
import { useChartColors } from '@mobile/features/Indicators/_Hooks/useChartColors';
import type { BarRowProps } from '@mobile/features/Indicators/_Types/BarRowProps';

const { indicators } = getTranslations('indicators');

function BarRowComponent(props: BarRowProps) {
  const { label, value, fraction, color } = props;
  const colors = useChartColors();

  return (
    <Box style={styles.row}>
      <Box style={styles.labels}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </Box>
      <StackedBar
        segments={[{ fraction, color }]}
        trackColor={colors.track}
        height={BAR_HEIGHT}
        radius={BAR_RADIUS}
        loadingLabel={indicators.charts.loading}
      />
    </Box>
  );
}

export const BarRow = memo(BarRowComponent);

const styles = StyleSheet.create((theme) => ({
  row: {
    gap: 6
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  label: {
    ...theme.typography.body,
    fontSize: 15
  },
  value: {
    ...theme.typography.label
  }
}));
