import { memo } from 'react';
import { UrgencySource } from '@clinai/domain';
import { getTranslations } from '@clinai/i18n';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import { useChartColors } from '@mobile/features/Indicators/_Hooks/useChartColors';
import type { UrgenciesChartProps } from '@mobile/features/Indicators/_Types/UrgenciesChartProps';
import { BarRow } from './BarRow';
import { ChartCard } from './ChartCard';

const { indicators } = getTranslations('indicators');

const SOURCE_LABELS: Record<UrgencySource, string> = {
  [UrgencySource.Tree]: indicators.urgencySources.tree,
  [UrgencySource.Ai]: indicators.urgencySources.ai
};

function UrgenciesChartComponent(props: UrgenciesChartProps) {
  const { urgencies } = props;
  const colors = useChartColors();
  const highest = Math.max(0, ...urgencies.bySpecialtyAndSource.map((urgency) => urgency.count));

  return (
    <ChartCard title={indicators.charts.urgencies} testID={IndicatorsTestId.UrgenciesChart}>
      {urgencies.total === 0 && <Text style={styles.empty}>{indicators.charts.noData}</Text>}
      {urgencies.bySpecialtyAndSource.map((urgency) => (
        <BarRow
          key={`${urgency.specialtyName}-${urgency.source}`}
          label={`${urgency.specialtyName} · ${SOURCE_LABELS[urgency.source]}`}
          value={String(urgency.count)}
          fraction={highest === 0 ? 0 : urgency.count / highest}
          color={urgency.source === UrgencySource.Ai ? colors.warning : colors.primary}
        />
      ))}
    </ChartCard>
  );
}

export const UrgenciesChart = memo(UrgenciesChartComponent);

const styles = StyleSheet.create((theme) => ({
  empty: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));
