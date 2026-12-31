import React from 'react';
import { Text, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { typography } from '../../theme/typography';
import { spacing, radius, minTouchSize } from '../../theme/spacing';
import { AlpinePressable } from './AlpinePressable';
import { z, zs } from '../../theme/scale';

interface ActivityChipProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  isSelected?: boolean;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}

/**
 * Icon + label chip for activity filtering.
 * Selected = lime fill; pressed = scale 0.992 + background emphasis + selection haptic.
 */
export function ActivityChip({
  icon,
  label,
  isSelected = false,
  onPress,
  disabled = false,
  testID,
}: ActivityChipProps) {
  const { colors } = useTheme();

  const chipStyle: ViewStyle = {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: minTouchSize,
    minHeight: minTouchSize + z(20),
    paddingHorizontal: z(spacing.md),
    paddingVertical: z(spacing.sm),
    borderRadius: z(radius.chip),
    backgroundColor: isSelected ? colors.accent : colors.surfaceRaised,
    borderWidth: 1,
    borderColor: isSelected ? colors.accent : colors.border,
    gap: z(spacing.xs),
  };

  return (
    <AlpinePressable pressedScale={0.92}
      onPress={onPress}
      disabled={disabled}
      haptic="selection"
      style={chipStyle}
      pressedStyle={{
        backgroundColor: isSelected ? colors.accentPressed : colors.surface,
      }}
      disabledStyle={{
        backgroundColor: colors.divider,
        borderColor: colors.divider,
      }}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={`${label}${isSelected ? ', selected' : ''}`}
      accessibilityState={{ selected: isSelected, disabled }}
    >
      <Ionicons
        name={icon}
        size={z(22)}
        color={disabled ? colors.textDisabled : isSelected ? colors.surface : colors.textSecondary}
      />
      <Text
        style={[
          zs(typography.caption),
          { color: disabled ? colors.textDisabled : isSelected ? colors.surface : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </AlpinePressable>
  );
}
