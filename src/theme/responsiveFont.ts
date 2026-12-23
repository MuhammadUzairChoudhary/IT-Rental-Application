import { Dimensions, PixelRatio } from 'react-native';

/**
 * Responsive font utility — scales font sizes proportionally to screen width
 * AND respects device-level accessibility font scaling (Dynamic Type / font size setting).
 *
 * Base design width: 375px (iPhone 13 mini / standard mobile design).
 * This ensures text is comfortable on all screen sizes and for users who
 * increase their device's font size for accessibility.
 */

const SCREEN_WIDTH = Dimensions.get('window').width;

/**
 * Compact OLX-inspired mobile scale:
 * - Standard phones (360px–480px): 1.0× (no inflation on 412px/430px Android screens)
 * - Small phones (<360px): 0.92×
 * - Tablets (>=768px): 1.08×
 * Note: React Native <Text> already applies device accessibility font scaling natively.
 */
const WIDTH_SCALE = SCREEN_WIDTH < 360 ? 0.92 : SCREEN_WIDTH >= 768 ? 1.08 : 1.0;

/**
 * Responsive font size.
 */
export function rf(size: number): number {
  return PixelRatio.roundToNearestPixel(size * WIDTH_SCALE);
}

/**
 * Computes a responsive lineHeight from a design-lineHeight value.
 * Scales proportionally with the combined scale factor.
 *
 * @param lineHeight - The base lineHeight value from the design.
 * @returns Scaled lineHeight, rounded to the nearest pixel.
 *
 * Example:
 *   rlh(24) → same as rf(24) → 24 (at 375px), scales up on larger screens/text
 */
export function rlh(lineHeight: number): number {
  return PixelRatio.roundToNearestPixel(lineHeight * WIDTH_SCALE);
}
