import type { ReactNode } from 'react';

export interface AgendaDayButtonProps {
  children: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  testID: string;
}
