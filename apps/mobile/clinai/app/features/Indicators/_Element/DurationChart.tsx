import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import { useChartColors } from '@mobile/features/Indicators/_Hooks/useChartColors';
import type { DurationChartProps } from '@mobile/features/Indicators/_Types/DurationChartProps';
import { formatDecimal } from '@mobile/features/Indicators/_Utils/formatDecimal';
import { BarRow } from './BarRow';
import { ChartCard } from './ChartCard';

const { indicators } = getTranslations('indicators');

const minutesLabel = (minutes: number | null) =>
  minutes === null
    ? indicators.empty
    : replaceTranslation(indicators.minutes, [formatDecimal(minutes)]);

function DurationChartComponent(props: DurationChartProps) {
  const { duration } = props;
  const colors = useChartColors();
  const withMinutes = duration.withPreConsultation.averageMinutes;
  const withoutMinutes = duration.withoutPreConsultation.averageMinutes;
  const longest = Math.max(withMinutes ?? 0, withoutMinutes ?? 0);
  const fractionOf = (minutes: number | null) => (longest === 0 ? 0 : (minutes ?? 0) / longest);

  return (
    <ChartCard title={indicators.charts.duration} testID={IndicatorsTestId.DurationChart}>
      <BarRow
        label={indicators.charts.withPreConsultation}
        value={minutesLabel(withMinutes)}
        fraction={fractionOf(withMinutes)}
        color={colors.primary}
      />
      <BarRow
        label={indicators.charts.withoutPreConsultation}
        value={minutesLabel(withoutMinutes)}
        fraction={fractionOf(withoutMinutes)}
        color={colors.dark}
      />
      {withMinutes !== null && withoutMinutes !== null && (
        <Text style={styles.note}>
          {replaceTranslation(indicators.charts.durationDifference, [
            formatDecimal(Math.abs(withoutMinutes - withMinutes))
          ])}
        </Text>
      )}
    </ChartCard>
  );
}

export const DurationChart = memo(DurationChartComponent);

const styles = StyleSheet.create((theme) => ({
  note: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  }
}));
