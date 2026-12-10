import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { useIndicatorCasesQuery } from '@mobile/data/api/indicators/useIndicatorCasesQuery';
import { CARD_LABELS } from '@mobile/features/Indicators/_Constants/cardOrder';
import {
  DATE_COLUMN_WIDTH,
  VALUE_COLUMN_WIDTH
} from '@mobile/features/Indicators/_Constants/indicatorsLayout';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import type { IndicatorCasesProps } from '@mobile/features/Indicators/_Types/IndicatorCasesProps';
import { CaseRow } from './CaseRow';

const { common, indicators } = getTranslations('common', 'indicators');

function IndicatorCasesComponent(props: IndicatorCasesProps) {
  const { indicator, query, onBack } = props;
  const { indicatorCases, isLoading, isError } = useIndicatorCasesQuery(indicator, query);
  const cases = indicatorCases?.cases ?? [];
  const showPatient = cases.some((item) => item.patientName !== null);
  const showValue = cases.some((item) => item.value !== null);

  return (
    <Box style={styles.content}>
      <Button
        testID={IndicatorsTestId.CasesBack}
        accessibilityLabel={indicators.backToIndicators}
        onPress={onBack}
        style={styles.back}
      >
        <Icon name={IconName.ChevronLeft} color="primary" size={18} />
        <Text style={styles.backLabel}>{indicators.backToIndicators}</Text>
      </Button>
      <Box style={styles.titles}>
        <Text
          testID={IndicatorsTestId.CasesTitle}
          variant={TextVariant.Display}
          style={styles.title}
        >
          {CARD_LABELS[indicator]}
        </Text>
        {indicatorCases && (
          <Text style={styles.meta}>
            {replaceTranslation(indicators.casesCount, [cases.length])}
          </Text>
        )}
      </Box>
      <Box style={styles.card}>
        {isLoading && <Text style={styles.message}>{common.loading}</Text>}
        {isError && <Text style={styles.message}>{indicators.casesLoadError}</Text>}
        {indicatorCases && cases.length === 0 && (
          <Text testID={IndicatorsTestId.CasesEmpty} style={styles.message}>
            {indicators.noCases}
          </Text>
        )}
        {cases.length > 0 && (
          <Box style={styles.headerRow}>
            <Text style={[styles.heading, styles.date]}>{indicators.columns.date}</Text>
            <Text style={[styles.heading, styles.flex]}>{indicators.columns.doctor}</Text>
            {showPatient && (
              <Text style={[styles.heading, styles.flex]}>{indicators.columns.patient}</Text>
            )}
            <Text style={[styles.heading, styles.flex]}>{indicators.columns.outcome}</Text>
            {showValue && (
              <Text style={[styles.heading, styles.value]}>{indicators.columns.value}</Text>
            )}
          </Box>
        )}
        {cases.map((item, index) => (
          <CaseRow
            key={`${item.startsAt}-${index}`}
            indicator={indicator}
            item={item}
            showPatient={showPatient}
            showValue={showValue}
          />
        ))}
      </Box>
    </Box>
  );
}

export const IndicatorCases = memo(IndicatorCasesComponent);

const styles = StyleSheet.create((theme) => ({
  content: {
    padding: theme.spacing.xl,
    gap: 20
  },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: theme.spacing.xs
  },
  backLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  },
  titles: {
    gap: theme.spacing.xs
  },
  title: {
    fontSize: 32,
    lineHeight: 38
  },
  meta: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing.sm,
    ...theme.shadow.light
  },
  headerRow: {
    flexDirection: 'row'
  },
  heading: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.65,
    textTransform: 'uppercase',
    color: theme.colors.textMuted,
    paddingVertical: 12,
    paddingHorizontal: 20
  },
  date: {
    width: DATE_COLUMN_WIDTH
  },
  flex: {
    flex: 1
  },
  value: {
    width: VALUE_COLUMN_WIDTH,
    textAlign: 'right'
  },
  message: {
    ...theme.typography.body,
    color: theme.colors.textMuted,
    padding: 20
  }
}));
