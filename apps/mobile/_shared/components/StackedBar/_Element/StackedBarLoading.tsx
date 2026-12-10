import { memo } from 'react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import type { StackedBarProps } from '@clinai/mobile-shared/components/StackedBar/Public/types';

function StackedBarLoadingComponent(props: StackedBarProps) {
  const { trackColor, height, radius, loadingLabel, testID } = props;

  return (
    <View
      testID={testID ? `${testID}-loading` : undefined}
      accessibilityLabel={loadingLabel}
      accessibilityRole="progressbar"
      style={[styles.track, { height, borderRadius: radius, backgroundColor: trackColor }]}
    />
  );
}

export const StackedBarLoading = memo(StackedBarLoadingComponent);

const styles = StyleSheet.create({
  track: {
    width: '100%'
  }
});
