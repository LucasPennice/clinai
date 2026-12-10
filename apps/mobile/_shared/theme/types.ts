export interface MobileThemeColors {
  background: string;
  surface: string;
  surfaceMuted: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  accent: string;
  border: string;
  danger: string;
  dangerSurface: string;
  onDanger: string;
  warningSurface: string;
  onWarning: string;
  successSurface: string;
  onSuccess: string;
  brandSurface: string;
  onBrandSurface: string;
  onBrandSurfaceMuted: string;
  brandSurfaceActive: string;
  primarySurface: string;
  onPrimarySurface: string;
  neutralSurface: string;
  onNeutral: string;
  urgent: string;
  onUrgent: string;
  rowHighlight: string;
  borderStrong: string;
  brandDivider: string;

  mediaSurface: string;

  scrim: string;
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
  pill: number;
}

export interface MobileThemeTextStyle {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
}

export interface MobileThemeTypography {
  display: MobileThemeTextStyle;
  title: MobileThemeTextStyle;
  body: MobileThemeTextStyle;
  label: MobileThemeTextStyle;
  button: MobileThemeTextStyle;
  caption: MobileThemeTextStyle;
}

export interface MobileThemeSizes {
  control: number;
  logo: number;
  brandMark: number;
  icon: number;
  quickAccess: number;
}

export interface MobileThemeShadow {
  boxShadow: string;
}

export interface MobileThemeShadows {
  light: MobileThemeShadow;
  medium: MobileThemeShadow;
  heavy: MobileThemeShadow;
}

export interface MobileTheme {
  colors: MobileThemeColors;
  spacing: MobileThemeSpacing;
  radius: MobileThemeRadius;
  typography: MobileThemeTypography;
  sizes: MobileThemeSizes;
  shadow: MobileThemeShadows;
}
