import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/spacing';
import { AlpinePressable } from './AlpinePressable';
import { z } from '../../theme/scale';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  testID?: string;
  accessibilityLabel?: string;
  padded?: boolean;
  elevated?: boolean;
  style?: ViewStyle;
}

export function Card({
  children,
  onPress,
  padded = true,
  elevated = false,
  style,
  testID,
  accessibilityLabel,
}: CardProps) {
  const { colors } = useTheme();

  const cardStyle: ViewStyle = {
    backgroundColor: colors.surfaceRaised,
    borderRadius: z(radius.card),
    // All cards use a 1px hairline border and NO shadow.
    borderWidth: 1,
    borderColor: colors.divider,
    ...(padded && {
      padding: z(spacing.lg),
    }),
    ...style,
  };

  if (onPress) {
    return (
      <AlpinePressable
        onPress={onPress}
        style={cardStyle}
        pressedStyle={{ backgroundColor: colors.surface }}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </AlpinePressable>
    );
  }

  return (
    <View style={cardStyle} testID={testID}>
      {children}
    </View>
  );
}
