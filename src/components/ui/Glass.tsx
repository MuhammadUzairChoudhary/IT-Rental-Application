import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';

/**
 * The blur behind a floating surface on phones, with the surface's fill on top
 * of it, as Figma draws it. Put it first inside a surface with no fill of its own.
 * In the browser `glass()` from theme/figma does the same job with CSS.
 */
export function Glass({ radius, fill }: { radius: number; fill: string }) {
  if (Platform.OS === 'web') return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}>
      <BlurView intensity={25} tint="light" experimentalBlurMethod="dimezisBlurView" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: fill }]} />
    </View>
  );
}
