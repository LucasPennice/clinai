import { memo } from 'react';
import { Text as NativeText } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import type { TextProps } from './types';
import { TextVariant } from './TextVariant';

function TextComponent(props: TextProps) {
  const { children, variant = TextVariant.Body, style, testID, accessibilityRole } = props;

  return (
    <NativeText
      testID={testID}
      accessibilityRole={accessibilityRole}
      style={[styles.base, styles[variant], style]}
    >
      {children}
    </NativeText>
  );
}

export const Text = memo(TextComponent);

const styles = StyleSheet.create((theme) => ({
  base: {
    color: theme.colors.text
  },
  display: theme.typography.display,
  title: theme.typography.title,
  body: theme.typography.body,
  label: theme.typography.label,
  caption: {
    ...theme.typography.caption,
    color: theme.colors.textMuted
  }
}));
