import { memo } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StyleSheet } from 'react-native-unistyles';
import type { ScreenProps } from './types';

function ScreenComponent(props: ScreenProps) {
  const { children, testID } = props;

  return (
    <SafeAreaView testID={testID} style={styles.screen}>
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
