/** How much of the bottom of the screen the on-screen keyboard is covering. */
import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (Platform.OS === 'web') {
      // A browser sends no keyboard events; what it can still see gets smaller.
      const view = typeof window === 'undefined' ? null : window.visualViewport;
      if (!view) return undefined;
      const measure = () => {
        const covered = Math.round(window.innerHeight - view.height - view.offsetTop);
        // Small changes are the browser's own bars coming and going.
        setHeight(covered > 120 ? covered : 0);
      };
      view.addEventListener('resize', measure);
      view.addEventListener('scroll', measure);
      return () => {
        view.removeEventListener('resize', measure);
        view.removeEventListener('scroll', measure);
      };
    }

    const shown = Keyboard.addListener('keyboardDidShow', (e) => setHeight(e.endCoordinates.height));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setHeight(0));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  // Android measures its keyboard from the top of the navigation bar, not from
  // the bottom of the screen the app draws to, so that strip is added back.
  return height && Platform.OS === 'android' ? height + bottom : height;
}
