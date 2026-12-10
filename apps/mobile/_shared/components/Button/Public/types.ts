import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface ButtonProps {
  children: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
}
