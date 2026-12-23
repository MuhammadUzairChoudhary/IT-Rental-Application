import React from 'react';
import { View, Text, type ViewStyle } from 'react-native';
import { typography } from '../../theme/typography';
import { spacing, radius } from '../../theme/spacing';
import type { RentalStatusVariant } from '../../types/rental';

type BadgeVariant = RentalStatusVariant | 'neutral';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  testID?: string;
}

const STATUS_COLORS: Record<BadgeVariant, { bg: string; text: string; dot: string }> = {
  pending: { bg: '#FEF3C7', text: '#B45309', dot: '#B45309' },
  info: { bg: '#EFF6FF', text: '#2563EB', dot: '#2563EB' },
  warning: { bg: '#FEF3C7', text: '#B45309', dot: '#B45309' },
  success: { bg: '#ECFDF5', text: '#059669', dot: '#059669' },
  error: { bg: '#FEE2E2', text: '#DC2626', dot: '#DC2626' },
  neutral: { bg: '#F4F6F8', text: '#475569', dot: '#475569' },
};

export function StatusBadge({ label, variant = 'neutral', testID }: StatusBadgeProps) {
  const colors_ = STATUS_COLORS[variant];

  const badgeStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.chip,
    backgroundColor: colors_.bg,
    gap: spacing.xs,
  };

  return (
    <View style={badgeStyle} testID={testID} accessibilityLabel={label}>
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: colors_.dot,
        }}
      />
      <Text style={[typography.labelMedium, { color: colors_.text }]}>{label}</Text>
    </View>
  );
}
