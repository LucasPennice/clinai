import { memo } from 'react';
import { getTranslations } from '@clinai/i18n';
import { Icon } from '@clinai/mobile-shared/components/Icon/Public/Icon';
import { IconName } from '@clinai/mobile-shared/components/Icon/Public/IconName';
import { Box } from '@clinai/mobile-shared/components/Layout/Public/Box';
import { Text } from '@clinai/mobile-shared/components/Text/Public/Text';
import { replaceTranslation } from '@clinai/utils';
import { StyleSheet } from 'react-native-unistyles';
import { IndicatorsTestId } from '@mobile/features/Indicators/_Constants/indicatorsTestIds';
import type { LowConcordanceNoticeProps } from '@mobile/features/Indicators/_Types/LowConcordanceNoticeProps';
import { formatDecimal } from '@mobile/features/Indicators/_Utils/formatDecimal';

const { indicators } = getTranslations('indicators');

function LowConcordanceNoticeComponent(props: LowConcordanceNoticeProps) {
  const { concordance } = props;

  return (
    <Box testID={IndicatorsTestId.LowConcordance} style={styles.notice}>
      <Icon name={IconName.Alert} color="onWarning" size={20} />
      <Text style={styles.text}>
        {replaceTranslation(indicators.lowConcordance, [
          formatDecimal(concordance.doesNotMatchPercentage ?? 0),
          concordance.total
        ])}
      </Text>
    </Box>
  );
}

export const LowConcordanceNotice = memo(LowConcordanceNoticeComponent);

const styles = StyleSheet.create((theme) => ({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.warningSurface
  },
  text: {
    ...theme.typography.body,
    flex: 1,
    color: theme.colors.onWarning
  }
}));
