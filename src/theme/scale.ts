/**
 * The designs are drawn on a 390 x 844 phone. Every size in the app is scaled by
 * how wide the phone is compared with that, so a narrower or wider phone shows
 * the same layout, only smaller or larger. Tablets and desktop windows are left
 * at the design sizes; they lay out more columns instead.
 *
 * Use createStyles in place of StyleSheet.create, z() for a size written inline,
 * and zs() for a style object used inline.
 */
import { Dimensions, ImageStyle, PixelRatio, StyleSheet, TextStyle, ViewStyle } from 'react-native';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

export const DESIGN_WIDTH = 390;

export function scaleFor(width: number, height: number): number {
  const short = Math.min(width, height);
  if (!short || short >= 600) return 1;
  return Math.min(Math.max(short / DESIGN_WIDTH, 0.8), 1.15);
}

const window = Dimensions.get('window');
export const SCALE = scaleFor(window?.width ?? 0, window?.height ?? 0);

/** A design size, as it should be on this phone. */
export function z(size: number): number {
  return SCALE === 1 ? size : PixelRatio.roundToNearestPixel(size * SCALE);
}

/** Border widths, flex, opacity and the like are deliberately not listed. */
const SCALED =
  /^(fontSize|lineHeight|letterSpacing|width|height|minWidth|minHeight|maxWidth|maxHeight|padding\w*|margin\w*|gap|rowGap|columnGap|border\w*Radius|top|left|right|bottom|flexBasis|shadowRadius)$/;

export function zs<T extends object>(style: T): T {
  if (SCALE === 1) return style;
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(style)) {
    out[key] = typeof value === 'number' && SCALED.test(key) ? z(value) : value;
  }
  return out as T;
}

export function createStyles<T extends NamedStyles<T> | NamedStyles<any>>(
  styles: T & NamedStyles<any>,
): T {
  if (SCALE === 1) return StyleSheet.create(styles) as T;
  const out: Record<string, unknown> = {};
  for (const [name, style] of Object.entries(styles)) out[name] = zs(style as object);
  return StyleSheet.create(out as any) as unknown as T;
}
