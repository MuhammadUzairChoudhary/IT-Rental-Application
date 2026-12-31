import React, { useEffect, useRef } from 'react';
import { Animated, View, type ViewStyle } from 'react-native';
import { colors } from '../../theme/colors';
import { usePrefersReducedMotion } from '../../theme/motion';
import { radius, spacing } from '../../theme/spacing';
import { z } from '../../theme/scale';

function usePulse() {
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
  return pulse;
}

function Bone({
  w,
  h,
  r = 6,
  style,
}: {
  w: number | `${number}%`;
  h: number;
  r?: number;
  style?: ViewStyle;
}) {
  return (
    <View
      style={[
        {
          width: w,
          height: z(h),
          borderRadius: z(r),
          backgroundColor: colors.surfaceSunken,
        },
        style,
      ]}
    />
  );
}

/** Matches ListingDetail: hero photo, title + verified row, Rent/Buy toggle, specs grid, sticky bottom bar. */
export function ListingDetailSkeleton({ topInset = 0 }: { topInset?: number }) {
  const pulse = usePulse();
  return (
    <Animated.View style={{ flex: 1, opacity: pulse, backgroundColor: colors.canvas }} accessibilityLabel="Loading listing">
      <View style={{ width: '100%', aspectRatio: 1.34, backgroundColor: colors.surfaceSunken }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: topInset + z(12), paddingHorizontal: z(16) }}>
          <Bone w={z(40)} h={40} r={20} style={{ backgroundColor: colors.surface }} />
          <View style={{ flexDirection: 'row', gap: z(8) }}>
            <Bone w={z(40)} h={40} r={20} style={{ backgroundColor: colors.surface }} />
            <Bone w={z(40)} h={40} r={20} style={{ backgroundColor: colors.surface }} />
          </View>
        </View>
      </View>

      <View style={{ padding: z(16), gap: z(16), flex: 1 }}>
        <View style={{ gap: z(8) }}>
          <Bone w="82%" h={22} />
          <Bone w="54%" h={14} />
        </View>

        <View style={{ flexDirection: 'row', gap: z(8) }}>
          <Bone w="48%" h={44} r={12} />
          <Bone w="48%" h={44} r={12} />
        </View>

        <View style={{ backgroundColor: colors.surface, borderRadius: z(14), borderWidth: 1, borderColor: colors.divider, padding: z(16), gap: z(12) }}>
          <Bone w="35%" h={14} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: z(12) }}>
            <Bone w="46%" h={36} r={8} />
            <Bone w="46%" h={36} r={8} />
            <Bone w="46%" h={36} r={8} />
            <Bone w="46%" h={36} r={8} />
          </View>
        </View>

        <View style={{ gap: z(8) }}>
          <Bone w="92%" h={14} />
          <Bone w="76%" h={14} />
        </View>
      </View>

      <View style={{ backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.divider, padding: z(16), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: z(16) }}>
        <View style={{ gap: z(6) }}>
          <Bone w={z(110)} h={20} />
          <Bone w={z(72)} h={12} />
        </View>
        <Bone w={z(150)} h={48} r={10} />
      </View>
    </Animated.View>
  );
}

/** Matches RentalDetail: status chip, item summary row, 5-step timeline, money breakdown card, action bar. */
export function RentalDetailSkeleton() {
  const pulse = usePulse();
  return (
    <Animated.View style={{ opacity: pulse, gap: z(16) }} accessibilityLabel="Loading rental">
      <View style={{ backgroundColor: colors.surface, borderRadius: z(16), borderWidth: 1, borderColor: colors.divider, padding: z(16), flexDirection: 'row', alignItems: 'center', gap: z(12) }}>
        <Bone w={z(56)} h={56} r={12} />
        <View style={{ flex: 1, gap: z(8) }}>
          <Bone w="72%" h={16} />
          <Bone w="48%" h={12} />
        </View>
      </View>

      <View style={{ backgroundColor: colors.surface, borderRadius: z(16), borderWidth: 1, borderColor: colors.divider, padding: z(16), gap: z(12) }}>
        <Bone w={z(110)} h={24} r={12} />
        <Bone w="65%" h={18} />
        {[0, 1, 2, 3, 4].map((step) => (
          <View key={step} style={{ flexDirection: 'row', alignItems: 'center', gap: z(12) }}>
            <Bone w={z(14)} h={14} r={7} />
            <Bone w="55%" h={14} />
          </View>
        ))}
      </View>

      <View style={{ backgroundColor: colors.surface, borderRadius: z(16), borderWidth: 1, borderColor: colors.divider, padding: z(16), gap: z(10) }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Bone w="40%" h={14} />
          <Bone w="24%" h={14} />
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Bone w="48%" h={14} />
          <Bone w="22%" h={14} />
        </View>
        <View style={{ height: 1, backgroundColor: colors.divider }} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Bone w="36%" h={16} />
          <Bone w="28%" h={16} />
        </View>
      </View>

      <Bone w="100%" h={48} r={10} />
    </Animated.View>
  );
}

/** Matches ChatThread: top header bar, pinned item strip, alternating bubbles, composer bar. */
export function ChatThreadSkeleton() {
  const pulse = usePulse();
  return (
    <Animated.View style={{ flex: 1, opacity: pulse, justifyContent: 'space-between', paddingVertical: z(12) }} accessibilityLabel="Loading conversation">
      <View style={{ gap: z(12) }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(12), paddingBottom: z(12), borderBottomWidth: 1, borderBottomColor: colors.divider }}>
          <Bone w={z(40)} h={40} r={10} />
          <Bone w={z(36)} h={36} r={18} />
          <View style={{ flex: 1, gap: z(6) }}>
            <Bone w="48%" h={16} />
            <Bone w="30%" h={12} />
          </View>
        </View>

        <View style={{ backgroundColor: colors.surface, borderRadius: z(14), borderWidth: 1, borderColor: colors.divider, padding: z(12), flexDirection: 'row', alignItems: 'center', gap: z(12) }}>
          <Bone w={z(44)} h={44} r={10} />
          <View style={{ flex: 1, gap: z(6) }}>
            <Bone w="62%" h={14} />
            <Bone w="36%" h={12} />
          </View>
        </View>

        <View style={{ gap: z(12), paddingTop: z(8) }}>
          <Bone w="68%" h={44} r={16} style={{ alignSelf: 'flex-start' }} />
          <Bone w="56%" h={40} r={16} style={{ alignSelf: 'flex-end' }} />
          <Bone w="74%" h={54} r={16} style={{ alignSelf: 'flex-start' }} />
          <Bone w="48%" h={38} r={16} style={{ alignSelf: 'flex-end' }} />
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(8), paddingTop: z(12) }}>
        <Bone w="82%" h={48} r={24} />
        <Bone w={z(48)} h={48} r={24} />
      </View>
    </Animated.View>
  );
}

/** Matches Search Results cards: photo, title, specs line, split Rent/Buy price boxes. */
export function SearchResultsSkeleton({ columns = 1 }: { columns?: number }) {
  const pulse = usePulse();
  const items = [0, 1, 2, 3];
  return (
    <View
      style={{
        flexDirection: columns > 1 ? 'row' : 'column',
        flexWrap: columns > 1 ? 'wrap' : 'nowrap',
        gap: z(spacing.md),
        paddingHorizontal: z(spacing.lg),
        paddingTop: z(spacing.md),
      }}
      accessibilityLabel="Loading search results"
    >
      {items.map((i) => (
        <Animated.View
          key={i}
          style={{
            opacity: pulse,
            ...(columns > 1 ? { width: '48%' } : {}),
            backgroundColor: colors.surface,
            borderRadius: z(radius.panel),
            borderWidth: 1,
            borderColor: colors.divider,
            overflow: 'hidden',
          }}
        >
          <View style={{ width: '100%', aspectRatio: 1.6, backgroundColor: colors.surfaceSunken }} />
          <View style={{ padding: z(spacing.md), gap: z(8) }}>
            <Bone w="78%" h={16} />
            <Bone w="54%" h={12} />
            <View style={{ flexDirection: 'row', gap: z(8), paddingTop: z(4) }}>
              <Bone w="48%" h={44} r={10} />
              <Bone w="48%" h={44} r={10} />
            </View>
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

/** Matches Shop Rental Requests: 3-segment tabs + request cards with item row, 2 facts, 2 action buttons. */
export function OwnerRequestsSkeleton() {
  const pulse = usePulse();
  return (
    <Animated.View style={{ opacity: pulse, gap: z(16), paddingTop: z(8) }} accessibilityLabel="Loading requests">
      <Bone w="100%" h={44} r={12} />
      {[0, 1, 2].map((i) => (
        <View
          key={i}
          style={{
            backgroundColor: colors.surface,
            borderRadius: z(16),
            borderWidth: 1,
            borderColor: colors.divider,
            padding: z(16),
            gap: z(12),
          }}
        >
          <Bone w={z(96)} h={24} r={12} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(12) }}>
            <Bone w={z(48)} h={48} r={10} />
            <View style={{ flex: 1, gap: z(6) }}>
              <Bone w="70%" h={15} />
              <Bone w="42%" h={12} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: z(12) }}>
            <Bone w="48%" h={32} r={8} />
            <Bone w="48%" h={32} r={8} />
          </View>
          <View style={{ flexDirection: 'row', gap: z(8) }}>
            <Bone w="48%" h={44} r={10} />
            <Bone w="48%" h={44} r={10} />
          </View>
        </View>
      ))}
    </Animated.View>
  );
}

/** Matches Renter Rentals tab cards: status chip, item thumb, 2 fact columns, action button. */
export function RentalsTabSkeleton() {
  const pulse = usePulse();
  return (
    <View style={{ gap: z(14), paddingHorizontal: z(spacing.lg), paddingTop: z(12) }} accessibilityLabel="Loading rentals">
      {[0, 1, 2].map((i) => (
        <Animated.View
          key={i}
          style={{
            opacity: pulse,
            backgroundColor: colors.surface,
            borderRadius: z(18),
            borderWidth: 1,
            borderColor: colors.divider,
            padding: z(16),
            gap: z(12),
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Bone w={z(104)} h={24} r={12} />
            <Bone w={z(68)} h={14} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(12) }}>
            <Bone w={z(52)} h={52} r={10} />
            <View style={{ flex: 1, gap: z(6) }}>
              <Bone w="72%" h={16} />
              <Bone w="45%" h={12} />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: z(12) }}>
            <Bone w="48%" h={30} r={8} />
            <Bone w="48%" h={30} r={8} />
          </View>
          <Bone w="100%" h={44} r={10} />
        </Animated.View>
      ))}
    </View>
  );
}
