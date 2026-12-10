import { memo } from 'react';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { CHART_CARD_MIN_WIDTH } from '@mobile/features/Indicators/_Constants/indicatorsLayout';
import type { ChartCardProps } from '@mobile/features/Indicators/_Types/ChartCardProps';

function ChartCardComponent(props: ChartCardProps) {
  const { title, testID, children } = props;

  return (
    <View testID={testID} accessibilityRole="summary" style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  );
}

export const ChartCard = memo(ChartCardComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    flexGrow: 1,
    flexBasis: CHART_CARD_MIN_WIDTH,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: theme.spacing.lg,
    gap: 18,
    ...theme.shadow.light
  },
  title: {
    fontFamily: theme.typography.label.fontFamily,
    fontSize: 18,
    lineHeight: 23,
    color: theme.colors.text
  }
}));
