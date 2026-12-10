export interface MobileThemeColors {
  background: string;
  surface: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  border: string;
}

export interface MobileThemeSpacing {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  screen: number;
}

export interface MobileThemeRadius {
  sm: number;
  md: number;
  lg: number;
}

export interface MobileThemeTextStyle {
  fontSize: number;
  lineHeight: number;
  fontWeight: '400' | '500' | '600' | '700';
}

export interface MobileThemeTypography {
  title: MobileThemeTextStyle;
  body: MobileThemeTextStyle;
  caption: MobileThemeTextStyle;
}

export interface MobileTheme {
  colors: MobileThemeColors;
  spacing: MobileThemeSpacing;
  radius: MobileThemeRadius;
  typography: MobileThemeTypography;
}
