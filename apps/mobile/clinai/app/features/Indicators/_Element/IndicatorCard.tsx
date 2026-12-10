import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Button } from '@clinai/mobile-shared/components/Button/Public/Button';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { CARD_MIN_WIDTH } from '@mobile/features/Indicators/_Constants/indicatorsLayout';
import {
  indicatorCardTestId,
  indicatorValueTestId
} from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import type { IndicatorCardProps } from '@mobile/features/Indicators/_Types/IndicatorCardProps';

const { indicators } = getTranslations('indicators');

function IndicatorCardComponent(props: IndicatorCardProps) {
  const { kind, label, value, detail, onOpen } = props;

  return (
    <Button
      testID={indicatorCardTestId(kind)}
      accessibilityLabel={replaceTranslation(indicators.openCases, [label])}
      onPress={() => onOpen(kind)}
      style={styles.card}
    >
      <Text style={styles.label}>{label}</Text>
      <Text testID={indicatorValueTestId(kind)} style={styles.value}>
        {value}
      </Text>
      <Text style={styles.detail}>{detail}</Text>
    </Button>
  );
}

export const IndicatorCard = memo(IndicatorCardComponent);

const styles = StyleSheet.create((theme) => ({
  card: {
    flexGrow: 1,
    flexBasis: CARD_MIN_WIDTH,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    padding: 20,
    gap: 6,
    ...theme.shadow.light
  },
  label: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  },
  value: {
    fontFamily: theme.typography.display.fontFamily,
    fontSize: 40,
    lineHeight: 46,
    color: theme.colors.primary
  },
  detail: {
    fontFamily: theme.typography.body.fontFamily,
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.textMuted
  }
}));
