import { memo } from 'react';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { StyleSheet } from 'react-native-unistyles';
import type { IndicatorsDashboardProps } from '@mobile/features/Indicators/_Types/IndicatorsDashboardProps';
import { toIndicatorCards } from '@mobile/features/Indicators/_Utils/toIndicatorCards';
import { ConcordanceChart } from './ConcordanceChart';
import { DurationChart } from './DurationChart';
import { IndicatorCard } from './IndicatorCard';
import { LowConcordanceNotice } from './LowConcordanceNotice';
import { UrgenciesChart } from './UrgenciesChart';

function IndicatorsDashboardComponent(props: IndicatorsDashboardProps) {
  const { indicators, onOpen } = props;

  return (
    <>
      {indicators.concordance.isLow && (
        <LowConcordanceNotice concordance={indicators.concordance} />
      )}
      <Box style={styles.cards}>
        {toIndicatorCards(indicators).map((card) => (
          <IndicatorCard
            key={card.kind}
            kind={card.kind}
            label={card.label}
            value={card.value}
            detail={card.detail}
            onOpen={onOpen}
          />
        ))}
      </Box>
      <Box style={styles.charts}>
        <DurationChart duration={indicators.consultationDuration} />
        <ConcordanceChart concordance={indicators.concordance} />
        <UrgenciesChart urgencies={indicators.urgencies} />
      </Box>
    </>
  );
}

export const IndicatorsDashboard = memo(IndicatorsDashboardComponent);

const styles = StyleSheet.create((theme) => ({
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md
  },
  charts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    gap: 20
  }
}));
