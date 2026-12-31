import React from 'react';
import { View, Text, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { colors as staticColors } from '../../theme/colors';
import { fontFamilies, typography } from '../../theme/typography';
import { rf } from '../../theme/responsiveFont';
import { minTouchSize, radius, spacing, touchSizes } from '../../theme/spacing';
import { AlpinePressable } from './AlpinePressable';
import { z } from '../../theme/scale';

/** Matches the notification-bell red and the unread bubble on chat cards. */
const UNREAD_RED = staticColors.error;

export type ChipVariant = 'default' | 'active' | 'accent';

interface ChipProps {
  label: string;
  onPress?: () => void;
  variant?: ChipVariant;
  disabled?: boolean;
  /** Explore-style pill: fully rounded, 32px tall, mono uppercase label.
   *  Touch target stays ≥44px via hit slop. */
  pill?: boolean;
  /**
   * Actionable count shown as a small red bubble beside the label
   * (e.g. archived chats with new messages). Hidden when absent or 0.
   */
  badgeCount?: number;
  testID?: string;
}

/**
 * Category / filter chip.
 *
 * States:
 * - default: neutral surface, graphite border
 * - active:  theme-black fill, white label (selected filter)
 * - accent:  informational (verified owner, etc.)
 * - pressed: background emphasis + 0.992 scale, selection haptic
 * - disabled: muted palette (never opacity alone) and no press handler
 */
export function Chip({
  label,
  onPress,
  variant = 'default',
  disabled = false,
  pill = false,
  badgeCount,
  testID,
}: ChipProps) {
  const { colors } = useTheme();
  const showBadge = badgeCount !== undefined && badgeCount > 0;
  // The chip label announces the count; the badge itself stays hidden from
  // screen readers so it is never announced twice.
  const badgeLabel = showBadge ? `${badgeCount} with new messages` : '';

  const renderBadge = () =>
    showBadge ? (
      <View
        style={{
          minWidth: z(18),
          height: z(18),
          paddingHorizontal: z(4),
          borderRadius: z(9),
          marginLeft: z(6),
          backgroundColor: UNREAD_RED,
          alignItems: 'center',
          justifyContent: 'center',
        }}
        // Decorative for screen readers — the chip's own label already
        // announces the count, so avoid double announcement on Android.
        importantForAccessibility="no"
      >
        <Text
          style={{
            fontFamily: fontFamilies.inter.bold,
            fontSize: rf(z(9)),
            lineHeight: rf(z(12)),
            color: colors.surface,
          }}
        >
          {badgeCount > 9 ? '9+' : badgeCount}
        </Text>
      </View>
    ) : null;

  const variants: Record<ChipVariant, { bg: string; border: string; text: string; pressedBg: string }> = {
    default: {
      bg: colors.surfaceRaised,
      border: colors.textSecondary,
      text: colors.textPrimary,
      pressedBg: colors.surface,
    },
    active: {
      bg: colors.accent,
      border: colors.accent,
      text: colors.surface,
      pressedBg: colors.surfaceSunken,
    },
    accent: {
      bg: colors.infoSubtle,
      border: colors.accent,
      text: colors.accent,
      pressedBg: colors.surfaceSunken,
    },
  };

  const chipStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: pill ? z(16) : z(spacing.md),
    paddingVertical: pill ? 0 : z(spacing.xs),
    borderRadius: pill ? z(9999) : z(radius.chip),
    borderWidth: 1,
    // Pill uses 36px visual height with extended hitSlop for 48px tap area.
    minHeight: pill ? z(touchSizes.chip) : minTouchSize,
    backgroundColor: variants[variant].bg,
    borderColor: variants[variant].border,
  };

  const textStyle = {
    ...typography.caption,
    color: disabled ? colors.textDisabled : variants[variant].text,
  };

  if (!onPress) {
    return (
      <View
        style={[
          chipStyle,
          // Disabled uses an explicit muted palette — never opacity alone.
          disabled && {
            backgroundColor: colors.divider,
            borderColor: colors.divider,
          },
        ]}
        testID={testID}
      >
        <Text style={textStyle}>{label}</Text>
        {renderBadge()}
      </View>
    );
  }

  return (
    <AlpinePressable
      onPress={onPress}
      disabled={disabled}
      haptic="selection"
      style={chipStyle}
      pressedStyle={{ backgroundColor: variants[variant].pressedBg, borderColor: variants[variant].border }}
      disabledStyle={{
        backgroundColor: colors.divider,
        borderColor: colors.divider,
      }}
      hitSlopSize={pill ? 'md' : undefined}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={badgeLabel ? `${label}, ${badgeLabel}` : label}
      accessibilityState={{ disabled, selected: variant === 'active' }}
    >
      {/* Row layout on an inner View — AlpinePressable wraps children in a
          column Animated.View, so the badge stays beside the label. */}
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={textStyle}>{label}</Text>
        {renderBadge()}
      </View>
    </AlpinePressable>
  );
}
