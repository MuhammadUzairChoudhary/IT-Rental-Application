import React from 'react';
import { View, ActivityIndicator, Platform } from 'react-native';
import { useAppFonts } from '../../hooks/useFonts';
import { colors } from '../../theme/colors';

interface FontGateProps {
  children: React.ReactNode;
}

export function FontGate({ children }: FontGateProps) {
  const { fontsLoaded, fontsError } = useAppFonts();

  if (fontsError) {
    // Fonts failed to load but we can still render with system fonts
    if (__DEV__) console.warn('[FontGate] Font loading error:', fontsError);
    return <>{children}</>;
  }

  // Web renders at once in a system font and swaps when the files arrive.
  if (!fontsLoaded && Platform.OS !== 'web') {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surface,
        }}
      >
        <ActivityIndicator size="large" color={colors.textPrimary} />
      </View>
    );
  }

  return <>{children}</>;
}
