import type { ReactNode } from 'react';
import type { AccessibilityRole, StyleProp, TextStyle } from 'react-native';
import type { TextVariant } from './TextVariant';

export interface TextProps {
  children: ReactNode;
  variant?: TextVariant;
  style?: StyleProp<TextStyle>;
  testID?: string;
  accessibilityRole?: AccessibilityRole;
}
