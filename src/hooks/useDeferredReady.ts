import { useEffect, useState } from 'react';
import { InteractionManager } from 'react-native';

/**
 * Defers heavy screen content mounting until the navigation transition settles
 * (capped at delayCapMs), so screen transitions move immediately with a skeleton
 * instead of blocking the JS thread during the slide animation.
 */
export function useDeferredReady(delayCapMs = 150): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const markReady = () => {
      if (active) setReady(true);
    };
    const task = InteractionManager.runAfterInteractions(markReady);
    const timer = setTimeout(markReady, delayCapMs);
    return () => {
      active = false;
      task.cancel();
      clearTimeout(timer);
    };
  }, [delayCapMs]);

  return ready;
}
