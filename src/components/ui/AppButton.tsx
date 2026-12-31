import React, { useCallback, useRef } from 'react';
import { View, Text, ActivityIndicator, type ViewStyle, type TextStyle } from 'react-native';
import { fontFamilies } from '../../theme/typography';
import { colors } from '../../theme/colors';
import { spacing, radius, touchSizes } from '../../theme/spacing';
import { pressMotion } from '../../theme/motion';
import { AlpinePressable, type HapticFeedback } from './AlpinePressable';
import { haptics } from '../../services/feedback/haptics';
import { z } from '../../theme/scale';

export type AppButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'ghost';
export type AppButtonSize = 'compact' | 'small' | 'medium' | 'large';

interface AppButtonProps {
  title: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  testID?: string;
  accessibilityLabel?: string;
}

interface VariantPalette {
  bg: string;
  pressedBg: string;
  text: string;
  border?: string;
  pressedBorder?: string;
  spinner: string;
}

/**
 * Alpine button system.
 *
 * Variants:
 * - primary:     the single most important action on a screen (lime fill, dark text)
 * - secondary:   a meaningful alternative (neutral surface, 1px border, high-contrast label)
 * - tertiary:    quiet text action that must not compete with the primary
 * - destructive: irreversible actions (dark red surface, error red label)
 * - ghost:       lowest-emphasis text action (Clear All, Sign Out)
 *
 * States: resting, pressed (0.985 scale + background shift, 80 ms), disabled
 * (muted palette — never opacity alone), loading (size preserved, label kept for
 * screen readers, duplicate submissions blocked).
 */
export function AppButton({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  testID,
  accessibilityLabel,
}: AppButtonProps) {
  const submitGuard = useRef(false);

  const sizeConfig: Record<AppButtonSize, { minHeight: number; paddingHorizontal: number; fontSize: number; lineHeight: number }> = {
    compact: { minHeight: z(touchSizes.buttonCompact), paddingHorizontal: z(spacing.md), fontSize: z(14), lineHeight: z(18) },
    small: { minHeight: z(touchSizes.buttonSmall), paddingHorizontal: z(spacing.lg), fontSize: z(14), lineHeight: z(18) },
    medium: { minHeight: z(touchSizes.buttonMedium), paddingHorizontal: z(20), fontSize: z(16), lineHeight: z(20) },
    large: { minHeight: z(touchSizes.buttonLarge), paddingHorizontal: z(spacing.xxl), fontSize: z(16), lineHeight: z(20) },
  };

  const palette: Record<AppButtonVariant, VariantPalette> = {
    primary: { bg: colors.accent, pressedBg: colors.accentPressed, text: colors.textOnAccent, border: colors.accent, spinner: colors.iconOnAccent },
    secondary: { bg: colors.surface, pressedBg: colors.surfaceSunken, text: colors.textPrimary, border: colors.borderStrong, spinner: colors.iconPrimary },
    tertiary: { bg: 'transparent', pressedBg: colors.accentSubtle, text: colors.textAccent, spinner: colors.iconAccent },
    ghost: { bg: 'transparent', pressedBg: colors.pressedOverlay, text: colors.textAccent, spinner: colors.iconAccent },
    destructive: { bg: colors.error, pressedBg: colors.error, text: colors.onError, border: colors.error, spinner: colors.onError },
  };
  const effects: Record<AppButtonVariant, object> = {
    primary: {},
    secondary: {},
    tertiary: {},
    ghost: {},
    destructive: {},
  };

  const active = palette[variant];
  const config = sizeConfig[size];

  // Disabled palettes — explicit colors so controls stay readable, never opacity-only.
  const disabledColors: VariantPalette = {
    bg: colors.surfaceSunken,
    pressedBg: colors.surfaceSunken,
    text: colors.textDisabled,
    spinner: colors.iconDisabled,
  };
  // Loading keeps the active palette — the button stays visibly engaged while
  // submitting; only `disabled` mutes it.
  const colorsToUse = disabled ? disabledColors : active;

  const isDestructiveOrPrimary = variant === 'primary' || variant === 'destructive';

  const handlePress = useCallback(() => {
    if (disabled || loading) return;
    // Duplicate-submission protection: ignore rapid re-presses before the
    // caller's loading state propagates.
    if (submitGuard.current) return;
    submitGuard.current = true;
    setTimeout(() => {
      submitGuard.current = false;
    }, 120);

    if (isDestructiveOrPrimary) {
      haptics.action();
    } else {
      haptics.selection();
    }
    onPress();
  }, [disabled, loading, isDestructiveOrPrimary, onPress]);

  const containerStyle: ViewStyle = {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: z(radius.button),
    minHeight: config.minHeight,
    paddingHorizontal: config.paddingHorizontal,
    backgroundColor: colorsToUse.bg,
    borderWidth: colorsToUse.border ? 1 : 0,
    borderColor: colorsToUse.border,
    maxWidth: z(touchSizes.formMaxWidth),
    ...(disabled ? {} : effects[variant]),
    ...(fullWidth ? { width: '100%', alignSelf: 'center' } : { minWidth: z(touchSizes.buttonMinWidth) }),
  };

  const labelStyle: TextStyle = {
    fontFamily: variant === 'ghost' ? fontFamilies.inter.semiBold : variant === 'tertiary' ? fontFamilies.inter.semiBold : fontFamilies.inter.bold,
    fontSize: config.fontSize,
    lineHeight: config.lineHeight,
    color: colorsToUse.text,
    textAlign: 'center',
  };

  return (
    <AlpinePressable
      onPress={handlePress}
      disabled={disabled || loading}
      haptic="none"
      pressedScale={pressMotion.buttonPressedScale}
      // Pressed feedback can only occur when handlers are attached (not
      // disabled/loading), so the active pressed palette is always safe here.
      pressedStyle={{
        backgroundColor: active.pressedBg,
        borderColor: active.pressedBorder ?? active.border,
      }}
      style={containerStyle}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      hitSlopSize={size === 'compact' ? 'md' : 'sm'}
    >
      <ViewRow>
        {loading && <ActivityIndicator size="small" color={colorsToUse.spinner} />}
        <Text style={[labelStyle, loading && { opacity: 0 }]} numberOfLines={1}>
          {title}
        </Text>
      </ViewRow>
    </AlpinePressable>
  );
}

function ViewRow({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: z(spacing.sm),
        flexShrink: 1,
      }}
    >
      {children}
    </View>
  );
}
