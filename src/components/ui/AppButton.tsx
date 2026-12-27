import React, { useCallback, useRef } from 'react';
import { View, Text, ActivityIndicator, type ViewStyle, type TextStyle } from 'react-native';
import { fontFamilies } from '../../theme/typography';
import { fill, glass, shadows } from '../../theme/figma';
import { spacing } from '../../theme/spacing';
import { pressMotion } from '../../theme/motion';
import { AlpinePressable, type HapticFeedback } from './AlpinePressable';
import { haptics } from '../../services/feedback/haptics';
import { z } from '../../theme/scale';

export type AppButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'ghost';
export type AppButtonSize = 'small' | 'medium' | 'large';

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
    small: { minHeight: z(40), paddingHorizontal: z(16), fontSize: z(13), lineHeight: z(18) },
    medium: { minHeight: z(48), paddingHorizontal: z(16), fontSize: z(15), lineHeight: z(20) },
    large: { minHeight: z(48), paddingHorizontal: z(16), fontSize: z(15), lineHeight: z(20) },
  };

  // Figma "Button": Primary, Secondary, Tertiary and Ghost. Destructive is the
  // confirm button of the design's dialog.
  const palette: Record<AppButtonVariant, VariantPalette> = {
    primary: { bg: fill.primary.backgroundColor, pressedBg: '#1E40AF', text: '#FFFFFF', border: fill.primary.borderColor, spinner: '#FFFFFF' },
    secondary: { bg: fill.secondary.backgroundColor, pressedBg: '#EFF6FF', text: '#1D4ED8', border: fill.secondary.borderColor, spinner: '#1D4ED8' },
    tertiary: { bg: fill.tertiary.backgroundColor, pressedBg: '#DBEAFE', text: '#1D4ED8', border: fill.tertiary.borderColor, spinner: '#1D4ED8' },
    ghost: { bg: fill.quiet.backgroundColor, pressedBg: '#F5F5F7', text: '#111113', border: fill.quiet.borderColor, spinner: '#111113' },
    destructive: { bg: '#DC2626', pressedBg: '#B91C1C', text: '#FFFFFF', border: '#DC2626', spinner: '#FFFFFF' },
  };
  const effects: Record<AppButtonVariant, object> = {
    primary: { ...shadows.primary, ...glass(10) },
    secondary: { ...shadows.secondary, ...glass(10) },
    tertiary: {},
    ghost: { ...shadows.chip, ...glass(10) },
    destructive: {},
  };

  const active = palette[variant];
  const config = sizeConfig[size];

  // Disabled palettes — explicit colors so controls stay readable, never opacity-only.
  const disabledColors: VariantPalette = {
    bg: '#F5F5F7',
    pressedBg: '#F5F5F7',
    text: '#8E8E93',
    border: '#F5F5F7',
    spinner: '#8E8E93',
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
    borderRadius: z(12),
    minHeight: config.minHeight,
    paddingHorizontal: config.paddingHorizontal,
    backgroundColor: colorsToUse.bg,
    borderWidth: colorsToUse.border ? 1 : 0,
    borderColor: colorsToUse.border,
    ...(disabled ? {} : effects[variant]),
    // Preserve the legacy stretch behaviour: buttons fill their column by
    // default; `fullWidth` is a no-op in that case but still works in rows.
    ...(fullWidth ? { width: '100%' } : {}),
  };

  const labelStyle: TextStyle = {
    fontFamily: variant === 'ghost' ? fontFamilies.inter.medium : variant === 'tertiary' ? fontFamilies.inter.semiBold : fontFamilies.inter.bold,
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
      hitSlopSize="sm"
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
