import React, { useEffect, useRef } from 'react';
import { Animated, View, type ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { usePrefersReducedMotion } from '../../theme/motion';
import { radius, spacing } from '../../theme/spacing';
import { z } from '../../theme/scale';

interface SkeletonListProps {
  variant?: 'card' | 'row' | 'grid';
  count?: number;
  style?: ViewStyle;
  testID?: string;
}

export function SkeletonList({
  variant = 'card',
  count = 4,
  style,
  testID,
}: SkeletonListProps) {
  const reducedMotion = usePrefersReducedMotion();
  const pulse = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (reducedMotion) {
      pulse.setValue(0.75);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse, reducedMotion]);

  const items = Array.from({ length: count }, (_, i) => i);

  if (variant === 'row') {
    return (
      <View style={[{ gap: z(spacing.md) }, style]} testID={testID} accessibilityLabel="Loading">
        {items.map((i) => (
          <Animated.View
            key={i}
            style={{
              opacity: pulse,
              flexDirection: 'row',
              alignItems: 'center',
              gap: z(spacing.md),
              padding: z(spacing.lg),
              borderRadius: z(radius.panel),
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.divider,
            }}
          >
            <View style={{ width: z(44), height: z(44), borderRadius: z(22), backgroundColor: colors.surfaceSunken }} />
            <View style={{ flex: 1, gap: z(8) }}>
              <View style={{ width: '58%', height: z(14), borderRadius: z(6), backgroundColor: colors.surfaceSunken }} />
              <View style={{ width: '82%', height: z(12), borderRadius: z(6), backgroundColor: colors.surfaceSunken }} />
            </View>
          </Animated.View>
        ))}
      </View>
    );
  }

  return (
    <View
      style={[
        variant === 'grid'
          ? { flexDirection: 'row', flexWrap: 'wrap', gap: z(spacing.md) }
          : { gap: z(spacing.md) },
        style,
      ]}
      testID={testID}
      accessibilityLabel="Loading"
    >
      {items.map((i) => (
        <Animated.View
          key={i}
          style={{
            opacity: pulse,
            ...(variant === 'grid' ? { width: '48%' } : {}),
            borderRadius: z(radius.panel),
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.divider,
            overflow: 'hidden',
          }}
        >
          <View style={{ width: '100%', aspectRatio: 1.6, backgroundColor: colors.surfaceSunken }} />
          <View style={{ padding: z(spacing.lg), gap: z(8) }}>
            <View style={{ width: '75%', height: z(16), borderRadius: z(6), backgroundColor: colors.surfaceSunken }} />
            <View style={{ width: '50%', height: z(12), borderRadius: z(6), backgroundColor: colors.surfaceSunken }} />
            <View style={{ width: '40%', height: z(16), borderRadius: z(6), backgroundColor: colors.surfaceSunken }} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}
