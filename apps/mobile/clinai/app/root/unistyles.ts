import { StyleSheet } from 'react-native-unistyles';
import type { MobileTheme } from '@clinai/mobile-shared/theme/types';
import { colors } from '@mobile/theme/colors';
import { radius, shadow, sizes, spacing, typography } from '@mobile/theme/tokens';

const light: MobileTheme = { colors, spacing, radius, typography, sizes, shadow };

StyleSheet.configure({
  themes: { light },
  settings: { initialTheme: 'light' }
});
