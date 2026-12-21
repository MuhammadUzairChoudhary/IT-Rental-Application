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
  pending: { bg: '#FDF1DC', text: '#8A5A00', dot: '#8A5A00' },
  info: { bg: '#E3F1EF', text: '#0F5B57', dot: '#0F5B57' },
  warning: { bg: '#FDF1DC', text: '#8A5A00', dot: '#8A5A00' },
  success: { bg: '#E7F4EC', text: '#1E7A46', dot: '#1E7A46' },
  error: { bg: '#FDECEA', text: '#B3261E', dot: '#B3261E' },
  neutral: { bg: '#EFEAE2', text: '#5B6866', dot: '#5B6866' },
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
