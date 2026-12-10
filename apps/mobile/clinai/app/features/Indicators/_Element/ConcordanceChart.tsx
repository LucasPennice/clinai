import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { StackedBar } from '@clinai/mobile-shared/components/StackedBar/Public/StackedBar';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import {
  BAR_RADIUS,
  STACKED_BAR_HEIGHT
} from '@mobile/features/Indicators/_Constants/indicatorsLayout';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import { useChartColors } from '@mobile/features/Indicators/_Hooks/useChartColors';
import type { ConcordanceChartProps } from '@mobile/features/Indicators/_Types/ConcordanceChartProps';
import { ChartCard } from './ChartCard';
import { LegendItem } from './LegendItem';

const { indicators } = getTranslations('indicators');

function ConcordanceChartComponent(props: ConcordanceChartProps) {
  const { concordance } = props;
  const colors = useChartColors();
  const results = [
    {
      label: indicators.concordanceResults.matches,
      count: concordance.matches,
      color: colors.primary
    },
    {
      label: indicators.concordanceResults.partial,
      count: concordance.partial,
      color: colors.warning
    },
    {
      label: indicators.concordanceResults.doesNotMatch,
      count: concordance.doesNotMatch,
      color: colors.dark
    }
  ];

  return (
    <ChartCard title={indicators.charts.concordance} testID={IndicatorsTestId.ConcordanceChart}>
      {concordance.total === 0 ? (
        <Text style={styles.empty}>{indicators.charts.noData}</Text>
      ) : (
        <>
          <StackedBar
            segments={results.map((result) => ({
              fraction: result.count / concordance.total,
              color: result.color
            }))}
            trackColor={colors.track}
            height={STACKED_BAR_HEIGHT}
            radius={BAR_RADIUS}
            loadingLabel={indicators.charts.loading}
            testID={`${IndicatorsTestId.ConcordanceChart}-bar`}
          />
          <Box style={styles.legend}>
            {results.map((result) => (
              <LegendItem
                key={result.label}
                label={replaceTranslation(indicators.legendItem, [result.label, result.count])}
                color={result.color}
              />
            ))}
          </Box>
        </>
      )}
    </ChartCard>
  );
}

export const ConcordanceChart = memo(ConcordanceChartComponent);

const styles = StyleSheet.create((theme) => ({
  legend: {
    gap: theme.spacing.sm
  },
  empty: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));
