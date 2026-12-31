import React from 'react';
import { View, type ViewStyle } from 'react-native';
import { AlpinePressable } from './AlpinePressable';
import { AppText } from './AppText';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, touchSizes } from '../../theme/spacing';
import { z } from '../../theme/scale';

interface ListRowProps {
  title: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/**
 * Standard tappable list row: 56px min height for 1-line, 72px for 2-line.
 * Whole row is tappable and grows cleanly with system font scaling.
 */
export function ListRow({
  title,
  subtitle,
  left,
  right,
  onPress,
  disabled = false,
  style,
  testID,
}: ListRowProps) {
  const { colors } = useTheme();
  const minHeight = z(subtitle ? touchSizes.listRowTwoLine : touchSizes.listRowOneLine);

  const content = (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          minHeight,
          paddingHorizontal: z(spacing.lg),
          paddingVertical: z(spacing.md),
          gap: z(spacing.md),
        },
        style,
      ]}
    >
      {left}
      <View style={{ flex: 1, gap: z(spacing.xs) }}>
        <AppText variant="bodyStrong" color={disabled ? 'textDisabled' : 'textPrimary'} numberOfLines={2}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="secondary" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );

  if (!onPress) {
    return (
      <View testID={testID} style={{ backgroundColor: colors.surface }}>
        {content}
      </View>
    );
  }

  return (
    <AlpinePressable
      onPress={onPress}
      disabled={disabled}
      haptic="selection"
      pressedStyle={{ backgroundColor: colors.pressedOverlay }}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${title}, ${subtitle}` : title}
      accessibilityState={{ disabled }}
    >
      {content}
    </AlpinePressable>
  );
}
