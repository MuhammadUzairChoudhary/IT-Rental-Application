/**
 * Shared surface effects mapped to the single "floating" shadow level.
 */
import { Platform } from 'react-native';
import { colors } from './colors';
import { borderTokens, elevation } from './elevation';

export const shadows = {
  card: elevation.none,
  panel: elevation.none,
  soft: elevation.none,
  active: elevation.none,
  chip: elevation.none,
  verified: elevation.none,
  primary: elevation.none,
  secondary: elevation.none,
  overlay: elevation.floating,
  tabBar: elevation.floating,
  addButton: elevation.floating,
  sheet: elevation.floating,
};

/** Blur behind floating controls. Phones use GlassSurface. */
export function glass(blur: 8 | 10 | 12): object {
  if (Platform.OS !== 'web') return {};
  const value = `blur(${blur}px)`;
  return { backdropFilter: value, WebkitBackdropFilter: value };
}

/** Semantic fills and borders for controls. */
export const fill = {
  control: { backgroundColor: colors.surface, ...borderTokens.divider },
  active: { backgroundColor: colors.accentSubtle, borderWidth: 1, borderColor: colors.accentBorder },
  primary: { backgroundColor: colors.accent, borderWidth: 1, borderColor: colors.accent },
  secondary: { backgroundColor: colors.surface, ...borderTokens.strong },
  tertiary: { backgroundColor: colors.accentSubtle, borderWidth: 1, borderColor: colors.accentBorder },
  quiet: { backgroundColor: colors.surfaceSunken, ...borderTokens.divider },
};
