import { memo } from 'react';
import { SystemBars } from 'react-native-edge-to-edge';
import type { StatusBarProps } from './types';

function StatusBarComponent(props: StatusBarProps) {
  const { style } = props;

  return <SystemBars style={style} />;
}

export const StatusBar = memo(StatusBarComponent);
