import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { Workspace } from '@mobile/components/Workspace/Public/Workspace';
import { useIndicatorsQuery } from '@mobile/data/api/indicators/useIndicatorsQuery';
import { WorkspaceSection } from '@mobile/data/domain/workspace/WorkspaceSection';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import { IndicatorCases } from '@mobile/features/Indicators/_Element/IndicatorCases';
import { IndicatorsDashboard } from '@mobile/features/Indicators/_Element/IndicatorsDashboard';
import { IndicatorsFilters } from '@mobile/features/Indicators/_Element/IndicatorsFilters';
import { IndicatorsHeader } from '@mobile/features/Indicators/_Element/IndicatorsHeader';
import { useIndicatorFilters } from '@mobile/features/Indicators/_Hooks/useIndicatorFilters';
import { useIndicatorsExport } from '@mobile/features/Indicators/_Hooks/useIndicatorsExport';
import { useSelectedIndicator } from '@mobile/features/Indicators/_Hooks/useSelectedIndicator';
import { formatPeriod } from '@mobile/features/Indicators/_Utils/formatPeriod';
import type { IndicatorsProps } from './types';

const { common, indicators: copy } = getTranslations('common', 'indicators');

function IndicatorsComponent(props: IndicatorsProps) {
  const { onSelectSection } = props;
  const filters = useIndicatorFilters();
  const { indicators, isLoading, isError } = useIndicatorsQuery(filters.query);
  const { exportCsv, isExporting, hasExportFailed } = useIndicatorsExport(
    filters.query,
    indicators
  );
  const selected = useSelectedIndicator();

  return (
    <Workspace
      testID={IndicatorsTestId.Screen}
      section={WorkspaceSection.Indicators}
      onSelectSection={onSelectSection}
    >
      {selected.selected ? (
        <IndicatorCases
          indicator={selected.selected}
          query={filters.query}
          onBack={selected.close}
        />
      ) : (
        <Box style={styles.content}>
          <IndicatorsHeader
            scope={indicators?.filterOptions ? copy.clinicScope : copy.doctorScope}
            periodLabel={indicators ? formatPeriod(indicators.period) : null}
            isSampleData={indicators?.isSampleData ?? false}
            canExport={indicators !== undefined}
            isExporting={isExporting}
            hasExportFailed={hasExportFailed}
            onExport={exportCsv}
          />
          <IndicatorsFilters
            period={filters.period}
            rangeFrom={filters.rangeFrom}
            rangeTo={filters.rangeTo}
            doctorId={filters.doctorId}
            specialtyId={filters.specialtyId}
            filterOptions={indicators?.filterOptions ?? null}
            onSelectPeriod={filters.selectPeriod}
            onChangeRangeFrom={filters.setRangeFrom}
            onChangeRangeTo={filters.setRangeTo}
            onSelectDoctor={filters.selectDoctor}
            onSelectSpecialty={filters.selectSpecialty}
          />
          {isLoading && (
            <Text testID={IndicatorsTestId.Loading} style={styles.message}>
              {common.loading}
            </Text>
          )}
          {isError && (
            <Text testID={IndicatorsTestId.Error} style={styles.message}>
              {copy.loadError}
            </Text>
          )}
          {indicators && <IndicatorsDashboard indicators={indicators} onOpen={selected.open} />}
        </Box>
      )}
    </Workspace>
  );
}

export const Indicators = memo(IndicatorsComponent);

const styles = StyleSheet.create((theme) => ({
  content: {
    padding: theme.spacing.xl,
    gap: 20
  },
  message: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  }
}));
