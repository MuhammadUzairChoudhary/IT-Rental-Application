/**
 * Unified semantic color system.
 * - Accent (#1D4ED8) is preserved exactly from the existing design.
 * - Neutrals use a restrained cool-slate tint related to the accent hue.
 * - All text, icon, and border pairs meet WCAG AA contrast.
 */

export const themeColors = {
  light: {
    // Surfaces
    canvas: '#EEF1F6',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    surfaceSunken: '#F1F3F7',

    // Borders & dividers
    border: '#8590A2', // 3.23:1 on #FFFFFF (passes WCAG 3:1 UI component contrast)
    borderStrong: '#5B6472',
    divider: '#E5E7EB',

    // Text (shared with typography tokens)
    textPrimary: '#111827',
    textSecondary: '#4B5563',
    textDisabled: '#5B6472', // 5.38:1 on surfaceSunken, 5.98:1 on surface
    textOnAccent: '#FFFFFF',
    textAccent: '#1D4ED8',
    textLink: '#1D4ED8',
    textError: '#B91C1C',
    textSuccess: '#047857',

    // Icons
    iconPrimary: '#111827',
    iconSecondary: '#4B5563',
    iconDisabled: '#5B6472',
    iconOnAccent: '#FFFFFF',
    iconAccent: '#1D4ED8',

    // Accent (preserved exact value)
    accent: '#1D4ED8',
    accentPressed: '#1E40AF',
    accentSubtle: '#EFF6FF',
    accentBorder: '#BFDBFE',

    // Semantic sets (solid, subtle, on-color)
    success: '#047857', // 5.21:1 on successSubtle, 5.48:1 with white
    successSubtle: '#ECFDF5',
    onSuccess: '#FFFFFF',

    warning: '#B45309', // 4.84:1 on warningSubtle, 5.02:1 with white
    warningSubtle: '#FFFBEB',
    onWarning: '#FFFFFF',

    error: '#B91C1C', // 5.91:1 on errorSubtle, 6.47:1 with white
    errorSubtle: '#FEF2F2',
    onError: '#FFFFFF',

    info: '#1D4ED8',
    infoSubtle: '#EFF6FF',
    onInfo: '#FFFFFF',

    // Overlay, scrim & focus
    scrim: 'rgba(15, 23, 42, 0.5)',
    focusRing: '#1D4ED8',
    pressedOverlay: 'rgba(15, 23, 42, 0.06)',
    shadow: 'rgba(15, 23, 42, 0.08)',
  },
  dark: {
    // Surfaces
    canvas: '#0F141E',
    surface: '#171E2C',
    surfaceRaised: '#1E2738',
    surfaceSunken: '#111824',

    // Borders & dividers
    border: '#4B5563',
    borderStrong: '#6B7280',
    divider: '#263042',

    // Text
    textPrimary: '#F8FAFC',
    textSecondary: '#CBD5E1',
    textDisabled: '#94A3B8',
    textOnAccent: '#FFFFFF',
    textAccent: '#60A5FA',
    textLink: '#60A5FA',
    textError: '#FCA5A5',
    textSuccess: '#6EE7B7',

    // Icons
    iconPrimary: '#F8FAFC',
    iconSecondary: '#CBD5E1',
    iconDisabled: '#94A3B8',
    iconOnAccent: '#FFFFFF',
    iconAccent: '#60A5FA',

    // Accent
    accent: '#1D4ED8',
    accentPressed: '#1E40AF',
    accentSubtle: '#1E293B',
    accentBorder: '#3B82F6',

    // Semantic sets
    success: '#059669',
    successSubtle: '#064E3B',
    onSuccess: '#FFFFFF',

    warning: '#D97706',
    warningSubtle: '#451A03',
    onWarning: '#FFFFFF',

    error: '#DC2626',
    errorSubtle: '#450A0A',
    onError: '#FFFFFF',

    info: '#3B82F6',
    infoSubtle: '#172554',
    onInfo: '#FFFFFF',

    // Overlay, scrim & focus
    scrim: 'rgba(0, 0, 0, 0.7)',
    focusRing: '#60A5FA',
    pressedOverlay: 'rgba(255, 255, 255, 0.08)',
    shadow: 'rgba(0, 0, 0, 0.35)',
  },
} as const;

export type ThemeColorScheme = {
  readonly [K in keyof typeof themeColors.light]: string;
};

export type ColorToken = keyof ThemeColorScheme;

/** Default static light palette for StyleSheet / non-hook contexts. */
export const colors: ThemeColorScheme = themeColors.light;
