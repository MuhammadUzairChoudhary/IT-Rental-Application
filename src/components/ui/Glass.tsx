import React from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../theme/ThemeContext';
import { elevation } from '../../theme/elevation';
import { z } from '../../theme/scale';

/**
 * Single switchable flag for real blur vs solid-surface fallback.
 * Mid-range Android devices ship the 94% solid-surface fallback to hold 60fps.
 */
export const GLASS_BLUR_ENABLED = Platform.OS !== 'android';

interface GlassSurfaceProps {
  radius?: number;
  /** Set false for photo-overlay buttons & counter (translucent tint + border + shadow, no real blur). */
  blur?: boolean;
  style?: ViewStyle;
  children?: React.ReactNode;
  testID?: string;
}

/**
 * Reusable Apple-style frosted glass surface.
 * Used ONLY on: bottom tab bar, scrolled sticky headers, and photo-overlay controls/counters.
 */
export function GlassSurface({ radius = 24, blur = true, style, children, testID }: GlassSurfaceProps) {
  const { colors, isDark } = useTheme();
  const r = z(radius);
  const tint = isDark ? 'rgba(23, 30, 44, 0.75)' : 'rgba(255, 255, 255, 0.75)';
  const fallbackFill = isDark ? 'rgba(23, 30, 44, 0.94)' : 'rgba(255, 255, 255, 0.94)';
  const innerBorder = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.50)';
  const useRealBlur = blur && GLASS_BLUR_ENABLED;

  return (
    <View
      testID={testID}
      style={[
        {
          borderRadius: r,
          borderWidth: 1,
          borderColor: innerBorder,
          backgroundColor: useRealBlur ? 'transparent' : fallbackFill,
        },
        elevation.floating,
        style,
      ]}
    >
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: r, overflow: 'hidden' }]}>
        {useRealBlur ? (
          <>
            <BlurView intensity={50} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />
          </>
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: blur ? colors.surface : tint, opacity: blur ? 0.94 : 1 }]} />
        )}
      </View>
      {children}
    </View>
  );
}

/** Backward-compatible background blur layer. */
export function Glass({ radius, fill }: { radius: number; fill: string }) {
  if (Platform.OS === 'web') return null;
  if (!GLASS_BLUR_ENABLED) {
    return (
      <View
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderRadius: radius, backgroundColor: fill }]}
      />
    );
  }
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
      <BlurView intensity={50} tint="light" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
    </View>
  );
}
