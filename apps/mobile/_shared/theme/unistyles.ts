import type { MobileTheme } from './types';

export interface MobileThemes {
  light: MobileTheme;
}

declare module 'react-native-unistyles' {
  export interface UnistylesThemes extends MobileThemes {}
}
