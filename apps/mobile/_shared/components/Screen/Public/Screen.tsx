import { memo } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import { StatusBar } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBar';
import { StatusBarStyle } from '@clinai/mobile-shared/components/StatusBar/Public/StatusBarStyle';
import type { ScreenProps } from './types';

function ScreenComponent(props: ScreenProps) {
  const { children, testID } = props;

  return (
    <SafeAreaView testID={testID} style={styles.screen}>
      <StatusBar style={StatusBarStyle.Dark} />
      <View style={styles.content}>{children}</View>
    </SafeAreaView>
  );
}

export const Screen = memo(ScreenComponent);

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  content: {
    flex: 1,
    padding: theme.spacing.screen
  }
}));
