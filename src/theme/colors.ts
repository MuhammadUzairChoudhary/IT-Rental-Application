export const colors = {
  // Core palette
  carbon950: '#16233B',
  carbon850: '#1C2C48',
  titanium100: '#ECE6DD',
  titanium50: '#F7F4EF',
  white: '#FFFFFF',

  // Signal colors
  primary: '#1F3A5F',
  primaryDark: '#142844',
  accent: '#F0A83A',
  iceBlue: '#2C5282',
  // Trust — verification blue, the recognizable "verified" tick.
  verified: '#1D9BF0',

  // Graphite neutrals
  graphite700: '#34435C',
  graphite500: '#55606F',
  graphite300: '#8A94A3',

  // Semantic colors
  success: '#1E7A46',
  successBackground: '#E7F4EC',
  warning: '#8A5A00',
  warningBackground: '#FDF1DC',
  error: '#B3261E',
  errorBackground: '#FDECEA',
  information: '#1F3A5F',
  informationBackground: '#E8EEF6',
} as const;

export type ColorToken = keyof typeof colors;

export const themeColors = {
  light: {
    background: '#FDFCFA',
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
