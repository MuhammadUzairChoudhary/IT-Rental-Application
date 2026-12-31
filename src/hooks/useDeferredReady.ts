import { useEffect, useState } from 'react';

/**
 * Defers heavy screen content mounting until the navigation transition settles
 * (capped at delayCapMs), so screen transitions move immediately with a skeleton
 * instead of blocking the JS thread during the slide animation.
 */
export function useDeferredReady(delayCapMs = 150): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), delayCapMs);
    return () => clearTimeout(timer);
  }, [delayCapMs]);

  return ready;
}
