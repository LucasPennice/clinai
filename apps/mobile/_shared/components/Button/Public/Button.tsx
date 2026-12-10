import { memo } from 'react';
import { Pressable } from 'react-native';
import type { ButtonProps } from './types';

function ButtonComponent(props: ButtonProps) {
  const { children, onPress, disabled, isSelected, style, testID, accessibilityLabel } = props;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected: isSelected }}
      disabled={disabled}
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  );
}

export const Button = memo(ButtonComponent);
