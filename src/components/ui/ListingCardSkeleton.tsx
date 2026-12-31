import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/spacing';
import { z } from '../../theme/scale';

interface ListingCardSkeletonProps {
  testID?: string;
}

export function ListingCardSkeleton({ testID }: ListingCardSkeletonProps) {
  const { colors } = useTheme();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: z(spacing.md),      // Figma: 12px
        gap: z(16),
        backgroundColor: colors.surfaceRaised,
        borderRadius: z(radius.card),
        borderWidth: 1,
        borderColor: colors.border,
      }}
      testID={testID}
      accessibilityLabel="Loading listing"
    >
      {/* Image skeleton (112×112) */}
      <View
        style={{
          width: z(112),
          height: z(112),
          borderRadius: z(radius.image),
          backgroundColor: colors.textSecondary,
        }}
      />
      {/* Content skeleton */}
      <View
        style={{
          flex: 1,
          height: z(112),
          justifyContent: 'space-between',
          paddingVertical: 0,
          gap: z(4),
        }}
      >
        {/* Title */}
        <View
          style={{
            width: '80%',
            height: z(14),
            borderRadius: z(radius.chip),
            backgroundColor: colors.textSecondary,
          }}
        />
        <View
          style={{
            width: '50%',
            height: z(14),
            borderRadius: z(radius.chip),
            backgroundColor: colors.textSecondary,
          }}
        />
        {/* Rating */}
        <View
          style={{
            width: '40%',
            height: z(12),
            borderRadius: z(radius.chip),
            backgroundColor: colors.textSecondary,
          }}
        />
        {/* Price */}
        <View
          style={{
            width: '35%',
            height: z(18),
            borderRadius: z(radius.chip),
            backgroundColor: colors.textSecondary,
          }}
        />
      </View>
    </View>
  );
}
