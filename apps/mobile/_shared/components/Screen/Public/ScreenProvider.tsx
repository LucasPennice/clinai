import type { ReactNode } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export function ScreenProvider(props: { children: ReactNode }) {
  const { children } = props;

  return <SafeAreaProvider>{children}</SafeAreaProvider>;
}
