import { Platform, TextStyle } from 'react-native';

// Web needs a fallback list, or text is drawn in a serif until the font arrives.
const family = (name: string, fallback = 'system-ui, sans-serif') =>
  Platform.OS === 'web' ? `${name}, ${fallback}` : name;

export type AppLocale = 'en' | 'ur';

/** Locale-switchable font families (only weights 400, 600, 700 are loaded). */
export function getFontFamily(locale: AppLocale = 'en') {
  if (locale === 'ur') {
    return {
      regular: family('NotoNastaliqUrdu_400Regular', 'system-ui, sans-serif'),
      semiBold: family('NotoNastaliqUrdu_600SemiBold', 'system-ui, sans-serif'),
      bold: family('NotoNastaliqUrdu_700Bold', 'system-ui, sans-serif'),
    };
  }
  return {
    regular: family('Inter_400Regular'),
    semiBold: family('Inter_600SemiBold'),
    bold: family('Inter_700Bold'),
  };
}

export const fontFamilies = {
  inter: {
    regular: family('Inter_400Regular'),
    medium: family('Inter_600SemiBold'),
    semiBold: family('Inter_600SemiBold'),
    bold: family('Inter_700Bold'),
  },
} as const;

export type FontFamily = keyof typeof fontFamilies;
export type FontWeight = 'regular' | 'semiBold' | 'bold';

const enFonts = getFontFamily('en');

/**
 * Unified 10-role typography system.
 * - Single font family: Inter (weights 400, 600, 700)
 * - Sentence case everywhere (no textTransform: 'uppercase')
 * - includeFontPadding: false on Android for clean vertical alignment
 */
export const typography = {
  display: {
    fontFamily: enFonts.bold,
    fontSize: 28,
    lineHeight: 34,
    includeFontPadding: false,
  } as TextStyle,
  title: {
    fontFamily: enFonts.semiBold,
    fontSize: 22,
    lineHeight: 28,
    includeFontPadding: false,
  } as TextStyle,
  heading: {
    fontFamily: enFonts.semiBold,
    fontSize: 18,
    lineHeight: 24,
    includeFontPadding: false,
  } as TextStyle,
  body: {
    fontFamily: enFonts.regular,
    fontSize: 16,
    lineHeight: 24,
    includeFontPadding: false,
  } as TextStyle,
  bodyStrong: {
    fontFamily: enFonts.semiBold,
    fontSize: 16,
    lineHeight: 24,
    includeFontPadding: false,
  } as TextStyle,
  secondary: {
    fontFamily: enFonts.regular,
    fontSize: 14,
    lineHeight: 20,
    includeFontPadding: false,
  } as TextStyle,
  caption: {
    fontFamily: enFonts.semiBold,
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
  } as TextStyle,
  button: {
    fontFamily: enFonts.semiBold,
    fontSize: 16,
    lineHeight: 20,
    includeFontPadding: false,
  } as TextStyle,
  price: {
    fontFamily: enFonts.bold,
    fontSize: 20,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  } as TextStyle,
  code: {
    fontFamily: enFonts.bold,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: 8,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  } as TextStyle,
} as const;

export type TypographyToken = keyof typeof typography;
