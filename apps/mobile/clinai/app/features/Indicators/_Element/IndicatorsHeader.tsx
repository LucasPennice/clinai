import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { TextVariant } from '@clinai/mobile-shared/components/Text/Public/TextVariant';
import { StyleSheet } from 'react-native-unistyles';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import type { IndicatorsHeaderProps } from '@mobile/features/Indicators/_Types/IndicatorsHeaderProps';

const { indicators } = getTranslations('indicators');

function IndicatorsHeaderComponent(props: IndicatorsHeaderProps) {
  const { scope, periodLabel, isSampleData, canExport, isExporting, hasExportFailed, onExport } =
    props;

  return (
    <Box style={styles.header}>
      <Box style={styles.titles}>
        <Text testID={IndicatorsTestId.Title} variant={TextVariant.Display} style={styles.title}>
          {indicators.title}
        </Text>
        <Box style={styles.meta}>
          <Text testID={IndicatorsTestId.Scope} style={styles.metaText}>
            {periodLabel ? `${scope} · ${periodLabel}` : scope}
          </Text>
          {isSampleData && (
            <Text testID={IndicatorsTestId.SampleData} style={styles.sample}>
              {indicators.sampleData}
            </Text>
          )}
        </Box>
      </Box>
      <Box style={styles.actions}>
        <Button
          testID={IndicatorsTestId.Export}
          accessibilityLabel={indicators.exportAction}
          disabled={!canExport || isExporting}
          onPress={onExport}
          style={styles.export}
        >
          <Text style={styles.exportLabel}>
            {isExporting ? indicators.exporting : indicators.exportAction}
          </Text>
        </Button>
        {hasExportFailed && (
          <Text testID={IndicatorsTestId.ExportError} style={styles.error}>
            {indicators.exportError}
          </Text>
        )}
      </Box>
    </Box>
  );
}

export const IndicatorsHeader = memo(IndicatorsHeaderComponent);

const styles = StyleSheet.create((theme) => ({
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
    alignItems: 'flex-end',
    justifyContent: 'space-between'
  },
  titles: {
    gap: theme.spacing.xs
  },
  title: {
    fontSize: 32,
    lineHeight: 38
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.spacing.sm
  },
  metaText: {
    ...theme.typography.body,
    color: theme.colors.textMuted
  },
  sample: {
    ...theme.typography.label,
    color: theme.colors.onWarning,
    backgroundColor: theme.colors.warningSurface,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 2
  },
  actions: {
    alignItems: 'flex-end',
    gap: theme.spacing.xs
  },
  export: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center'
  },
  exportLabel: {
    ...theme.typography.label,
    color: theme.colors.primary
  },
  error: {
    ...theme.typography.caption,
    color: theme.colors.danger
  }
}));
