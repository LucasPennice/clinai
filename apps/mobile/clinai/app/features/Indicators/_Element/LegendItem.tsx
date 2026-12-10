import { memo } from 'react';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { StyleSheet } from 'react-native-unistyles';
import { LEGEND_SWATCH_SIZE } from '@mobile/features/Indicators/_Constants/indicatorsLayout';
import type { LegendItemProps } from '@mobile/features/Indicators/_Types/LegendItemProps';

function LegendItemComponent(props: LegendItemProps) {
  const { label, color } = props;

  return (
    <Box style={styles.item}>
      <Box style={[styles.swatch, { backgroundColor: color }]} />
      <Text style={styles.label}>{label}</Text>
    </Box>
  );
}

export const LegendItem = memo(LegendItemComponent);

const styles = StyleSheet.create((theme) => ({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  swatch: {
    width: LEGEND_SWATCH_SIZE,
    height: LEGEND_SWATCH_SIZE,
    borderRadius: 3
  },
  label: {
    ...theme.typography.body,
    fontSize: 15
  }
}));
