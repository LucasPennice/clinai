import { memo } from 'react';
import { View } from 'react-native';
import type { ContainerProps } from './types';

function ContainerComponent(props: ContainerProps) {
  const { children, style, testID } = props;

  return (
    <View testID={testID} style={style}>
      {children}
    </View>
  );
}

export const Container = memo(ContainerComponent);
