import React from 'react';
import { View, Text, type ViewStyle } from 'react-native';
import { typography } from '../../theme/typography';
import { colors } from '../../theme/colors';
import { spacing, radius } from '../../theme/spacing';
import type { RentalStatusVariant } from '../../types/rental';
import { z, zs } from '../../theme/scale';

type BadgeVariant = RentalStatusVariant | 'neutral';

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  testID?: string;
}

const STATUS_COLORS: Record<BadgeVariant, { bg: string; text: string; dot: string }> = {
  pending: { bg: colors.warningSubtle, text: colors.warning, dot: colors.warning },
  info: { bg: colors.infoSubtle, text: colors.info, dot: colors.info },
  warning: { bg: colors.warningSubtle, text: colors.warning, dot: colors.warning },
  success: { bg: colors.successSubtle, text: colors.success, dot: colors.success },
  error: { bg: colors.errorSubtle, text: colors.error, dot: colors.error },
  neutral: { bg: colors.surfaceSunken, text: colors.textSecondary, dot: colors.iconSecondary },
};

export function StatusBadge({ label, variant = 'neutral', testID }: StatusBadgeProps) {
  const colors_ = STATUS_COLORS[variant];

  const badgeStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: z(spacing.sm),
    paddingVertical: z(spacing.xs),
    borderRadius: z(radius.chip),
    backgroundColor: colors_.bg,
    gap: z(spacing.xs),
  };

  return (
    <View style={badgeStyle} testID={testID} accessibilityLabel={label}>
      <View
        style={{
          width: z(6),
          height: z(6),
          borderRadius: z(3),
          backgroundColor: colors_.dot,
        }}
      />
      <Text style={[zs(typography.caption), { color: colors_.text }]}>{label}</Text>
    </View>
  );
}
