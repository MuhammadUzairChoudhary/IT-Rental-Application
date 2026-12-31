import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import * as Font from 'expo-font';

/**
 * Each @expo-google-fonts/* package exports a `useFonts` function, but we
 * want to load ALL font families together in one place so the rest of the
 * app never worries about fonts.
 *
 * The font name strings (e.g. 'SpaceGrotesk_700Bold') are what React Native
 * registers them as — they must match exactly what is used in the return of
 * require() calls.
 *
 * Fonts are loaded lazily inside the effect to avoid Node.js module resolution
 * failures in Jest (where .ttf files can't be require()'d).
 */
function getFontsToLoad(): Record<string, Font.FontSource> {
  // Load only the 3 Inter weights used by the unified type scale (400, 600, 700).
  const Inter_400Regular = require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf');
  const Inter_600SemiBold = require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf');
  const Inter_700Bold = require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf');

  const fonts: Record<string, number> = {
    Inter_400Regular,
    Inter_600SemiBold,
    Inter_700Bold,
  };

  if (Platform.OS !== 'web') return fonts;

  // On web, show fallback text while a font downloads instead of invisible text.
  return Object.fromEntries(
    Object.entries(fonts).map(([name, uri]) => [name, { uri, display: Font.FontDisplay.SWAP }]),
  );
}

export function useAppFonts() {
  const [fontsLoaded, setFontsLoaded] = useState(false);
  const [fontsError, setFontsError] = useState<Error | null>(null);

  useEffect(() => {
    let mounted = true;

    try {
      const FONTS_TO_LOAD = getFontsToLoad();

      Font.loadAsync(FONTS_TO_LOAD)
        .then(() => {
          if (mounted) setFontsLoaded(true);
        })
        .catch((error) => {
          if (__DEV__) console.warn('[Fonts] Failed to load custom fonts:', error);
          if (mounted) {
            setFontsError(error instanceof Error ? error : new Error(String(error)));
            setFontsLoaded(true);
          }
        });
    } catch (error) {
      // In test environments, require() of .ttf files may fail
      if (__DEV__) console.warn('[Fonts] Could not resolve font assets (test environment?):', error);
      if (mounted) {
        setFontsLoaded(true);
      }
    }

    return () => {
      mounted = false;
    };
  }, []);

  return { fontsLoaded, fontsError };
}