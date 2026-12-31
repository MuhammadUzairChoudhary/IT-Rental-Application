import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing } from '../../theme/spacing';
import { z } from '../../theme/scale';

export type DividerInset = 'none' | 'screen' | 'card' | 'leading';

interface DividerProps {
  color?: string;
  thickness?: number;
  marginVertical?: number;
  inset?: DividerInset;
  testID?: string;
}

/**
 * Single 1px hairline divider using the `divider` token.
 * Supports logical start/end insets for RTL readiness.
 */
export function Divider({
  color: customColor,
  thickness = 1,
  marginVertical = 0,
  inset = 'none',
  testID,
}: DividerProps) {
  const { colors } = useTheme();

  const insetStyle: ViewStyle =
    inset === 'screen' || inset === 'card'
      ? { marginStart: z(spacing.lg), marginEnd: z(spacing.lg) }
      : inset === 'leading'
        ? { marginStart: z(spacing.xxxxxl + spacing.sm), marginEnd: z(spacing.lg) }
        : {};

  const dividerStyle: ViewStyle = {
    height: thickness,
    backgroundColor: customColor ?? colors.divider,
    marginVertical: z(marginVertical),
    ...insetStyle,
  };

  return <View style={dividerStyle} testID={testID} />;
}
