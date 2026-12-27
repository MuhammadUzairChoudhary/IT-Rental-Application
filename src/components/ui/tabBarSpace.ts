import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from '../../theme/scale';

/** How far the floating tab bar sits above the screen edge: 28 on Figma's Explore. */
export function useTabBarGap(): number {
  const { bottom } = useSafeAreaInsets();
  // Android's three buttons are taller than the design's gap: stay above them.
  return bottom > z(34) ? bottom + z(8) : z(28);
}

/** Room a tab screen leaves at the end of its scroll so nothing hides under the bar. */
export function useTabBarSpace(): number {
  return useTabBarGap() + z(68) + z(12);
}
