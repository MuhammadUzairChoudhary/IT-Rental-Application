import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/spacing';
import { AppText } from './AppText';
import type { AvailabilityStatus } from '../../types/listing';
import { z } from '../../theme/scale';
import { colors } from '../../theme/colors';

interface AvailabilityBadgeProps {
  status: AvailabilityStatus;
  testID?: string;
}

const STATUS_CONFIG: Record<AvailabilityStatus, { label: string; bg: string; dot: string }> = {
  available: { label: 'Available', bg: colors.successSubtle, dot: colors.success },
  unavailable: { label: 'Unavailable', bg: colors.errorSubtle, dot: colors.error },
  booked: { label: 'Booked', bg: colors.warningSubtle, dot: colors.warning },
};

export function AvailabilityBadge({ status, testID }: AvailabilityBadgeProps) {
  const config = STATUS_CONFIG[status];

  const badgeStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: z(spacing.sm),
    paddingVertical: z(spacing.xs),
    borderRadius: z(radius.chip),
    backgroundColor: config.bg,
    gap: z(spacing.xs),
  };

  return (
    <View style={badgeStyle} testID={testID} accessibilityLabel={config.label}>
      <View
        style={{
          width: z(6),
          height: z(6),
          borderRadius: z(3),
          backgroundColor: config.dot,
        }}
      />
      <AppText variant="caption" style={{ color: config.dot }}>
        {config.label}
      </AppText>
    </View>
  );
}
