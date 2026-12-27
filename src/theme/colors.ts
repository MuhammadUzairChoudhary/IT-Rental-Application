export const colors = {
  // Core palette
  carbon950: '#333333',
  carbon850: '#1F1F1F',
  titanium100: '#E5E5E5',
  titanium50: '#F6F6F6',
  white: '#FFFFFF',

  // Signal colors
  primary: '#1D4ED8',
  primaryDark: '#1E40AF',
  accent: '#F7CC0F',
  iceBlue: '#06EFA5',
  // Trust — verification blue, the recognizable "verified" tick.
  verified: '#1D9BF0',

  // Neutral grays
  graphite700: '#4A4A4A',
  graphite500: '#6E6E6E',
  graphite300: '#9E9E9E',

  // Semantic colors
  success: '#059669',
  successBackground: '#E6FBF3',
  warning: '#B45309',
  warningBackground: '#FEF7D6',
  error: '#DC2626',
  errorBackground: '#FEE2E2',
  information: '#333333',
  informationBackground: '#F6F6F6',
} as const;

export type ColorToken = keyof typeof colors;

export const themeColors = {
  light: {
    background: '#FFFFFF',
    surface: colors.titanium50,
    surfaceElevated: colors.white,
    textPrimary: colors.carbon950,
    textSecondary: colors.graphite500,
    textTertiary: colors.graphite300,
    border: colors.titanium100,
    borderFocused: colors.graphite700,
    accentLight: colors.accent,
    accentOnDark: colors.accent,
    ...colors,
  },
  dark: {
    background: colors.carbon950,
    surface: colors.carbon850,
    surfaceElevated: colors.graphite700,
    textPrimary: colors.titanium50,
    textSecondary: colors.graphite300,
    textTertiary: colors.graphite500,
    border: colors.graphite700,
    borderFocused: colors.titanium100,
    accentLight: colors.accent,
    accentOnDark: colors.accent,
    ...colors,
  },
} as const;

export type ThemeColorScheme = typeof themeColors.light;
