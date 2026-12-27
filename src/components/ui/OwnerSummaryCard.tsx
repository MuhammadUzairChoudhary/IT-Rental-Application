import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';
import { AppText } from './AppText';
import { Avatar } from './Avatar';
import { Card } from './Card';
import type { Profile } from '../../types/profile';
import { z } from '../../theme/scale';

interface OwnerSummaryCardProps {
  owner: Profile;
  onPress?: () => void;
  compact?: boolean;
  testID?: string;
}

export function OwnerSummaryCard({
  owner,
  onPress,
  compact = false,
  testID,
}: OwnerSummaryCardProps) {
  const { colors } = useTheme();

  const isVerified = owner.verificationStatus === 'verified';

  return (
    <Card onPress={onPress} testID={testID}>
      <View style={{ gap: z(spacing.md) }}>
        {/* Header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(spacing.md) }}>
          <Avatar uri={owner.avatarUrl} name={owner.fullName} size={compact ? 'sm' : 'md'} />
          <View style={{ flex: 1, gap: z(spacing.xs) }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(spacing.sm) }}>
              <AppText variant="titleSmall">{owner.fullName}</AppText>
              {isVerified && (
                <Ionicons name="checkmark-circle" size={z(16)} color={colors.verified} />
              )}
            </View>
            {owner.location && (
              <AppText variant="bodySmall" color="textSecondary">
                {owner.location}
              </AppText>
            )}
          </View>
        </View>

        {/* Rating */}
        {owner.ratingAverage !== null && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(spacing.sm) }}>
            <Ionicons name="star" size={z(14)} color={colors.accent} />
            <AppText variant="bodyMedium" mono>
              {owner.ratingAverage.toFixed(1)}
            </AppText>
            <AppText variant="bodySmall" color="textTertiary">
              ({owner.ratingCount} review{owner.ratingCount !== 1 ? 's' : ''})
            </AppText>
          </View>
        )}

        {/* Bio */}
        {owner.bio && !compact && (
          <AppText variant="bodyMedium" color="textSecondary" numberOfLines={3}>
            {owner.bio}
          </AppText>
        )}
      </View>
    </Card>
  );
}
