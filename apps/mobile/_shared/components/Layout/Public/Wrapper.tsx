import { memo } from 'react';
import { View } from 'react-native';
import type { LayoutProps } from './types';

function WrapperComponent(props: LayoutProps) {
  const { children, style, testID } = props;

  return (
    <View testID={testID} style={style}>
      {children}
    </View>
  );
}

export const Wrapper = memo(WrapperComponent);
