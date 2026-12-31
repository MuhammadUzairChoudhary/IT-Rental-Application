import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing, touchSizes, iconSizes } from '../../theme/spacing';
import { AlpinePressable, type HapticFeedback } from './AlpinePressable';
import { AppIcon, type IconName } from './Icons';
import {
  headerActionContainer,
  headerActionPressed,
  resolveHeaderActionMode,
} from './headerActionStyles';
import type { ViewStyle } from 'react-native';
import { z } from '../../theme/scale';

interface IconButtonProps {
  /** Ionicons glyph — used unless `appIcon` is provided. */
  icon?: keyof typeof Ionicons.glyphMap;
  /** Custom Alpine icon (heavier, design-system glyph) — overrides `icon`. */
  appIcon?: IconName;
  onPress: () => void;
  /** Icon size in px (default 24). */
  size?: number;
  color?: string;
  disabled?: boolean;
  haptic?: HapticFeedback;
  /**
   * Header-action mode, matching BackButton:
   * - default: transparent (generic IconButton)
   * - bare: no stroke, no fill — flat non-white surfaces (grey chat field)
   * - overContent: translucent + hairline — over photography
   */
  bare?: boolean;
  overContent?: boolean;
  style?: ViewStyle;
  testID?: string;
  accessibilityLabel: string;
}

/**
 * Icon-only touch target. Minimum 44×44 px, visible pressed state
 * (subtle neutral surface), selection haptic, expanded hit slop.
 *
 * Header variants (bare / overContent) share the BackButton's three-mode
 * system via `headerActionStyles`.
 */
export function IconButton({
  icon,
  appIcon,
  onPress,
  size = iconSizes.standard,
  color,
  disabled = false,
  haptic = 'selection',
  bare = false,
  overContent = false,
  style,
  testID,
  accessibilityLabel,
}: IconButtonProps) {
  const { colors, isDark } = useTheme();
  const mode = bare || overContent ? resolveHeaderActionMode(bare, overContent) : null;

  const containerStyle: ViewStyle = {
    alignItems: 'center',
    justifyContent: 'center',
    width: z(touchSizes.iconButton),
    height: z(touchSizes.iconButton),
    borderRadius: z(radius.button),
    padding: z(spacing.xs),
    ...(mode ? headerActionContainer(mode, colors, isDark) : null),
    ...style,
  };

  return (
    <AlpinePressable
      onPress={onPress}
      disabled={disabled}
      haptic={haptic}
      hitSlopSize="sm"
      style={containerStyle}
      pressedStyle={mode ? headerActionPressed(mode, colors, isDark) : { backgroundColor: colors.surface }}
      // Explicit muted surface (never opacity alone) — the icon itself also
      // switches to textTertiary when disabled.
      disabledStyle={{ backgroundColor: colors.divider }}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
    >
      {appIcon ? (
        <AppIcon
          name={appIcon}
          size={size}
          color={disabled ? colors.textDisabled : (color ?? colors.textPrimary)}
        />
      ) : (
        <Ionicons name={icon} size={size} color={disabled ? colors.textDisabled : (color ?? colors.textPrimary)} />
      )}
    </AlpinePressable>
  );
}
