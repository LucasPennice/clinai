import { fonts } from './fonts';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  screen: 20
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999
};

export const typography = {
  display: { fontFamily: fonts.display, fontSize: 28, lineHeight: 32 },
  title: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  label: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20 },
  button: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 22 },
  caption: { fontFamily: fonts.body, fontSize: 14, lineHeight: 19 }
};

export const sizes = {
  control: 52,
  logo: 56,
  brandMark: 36,
  icon: 22,
  quickAccess: 88
};

export const shadow = {
  light: { boxShadow: '0px 2px 10px rgba(11, 47, 58, 0.08)' },
  medium: { boxShadow: '0px 4px 16px rgba(11, 47, 58, 0.12)' },
  heavy: { boxShadow: '0px 8px 28px rgba(11, 47, 58, 0.18)' }
};
