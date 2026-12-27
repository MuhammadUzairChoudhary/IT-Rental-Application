/**
 * How far content sits from the top and bottom of the screen: clear of the
 * phone's own bars, with room to breathe. A browser reports no bars at all, so
 * there is also a smallest distance.
 */
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from './scale';

export function useEdges() {
  const insets = useSafeAreaInsets();
  return {
    ...insets,
    top: Math.max(insets.top + z(12), z(32)),
    bottom: Math.max(insets.bottom + z(12), z(28)),
  };
}
