import React, { useCallback } from 'react';
import {
  Platform,
  Pressable,
  type StyleProp,
  type ViewStyle,
  type PressableProps,
} from 'react-native';
import { hitSlop } from '../../theme/spacing';
import { haptics } from '../../services/feedback/haptics';

export type HapticFeedback = 'none' | 'selection' | 'action';

interface AlpinePressableProps {
  children: React.ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  /** Semantic haptic fired on press-in. Defaults to none (opt-in). */
  haptic?: HapticFeedback;
  /** Applied while pressed: subtle background/border emphasis. */
  pressedStyle?: StyleProp<ViewStyle>;
  /** Applied when disabled. Avoid opacity-only for important controls. */
  disabledStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
  accessibilityRole?: PressableProps['accessibilityRole'];
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityState?: PressableProps['accessibilityState'];
  /** Layout callback forwarded to the Pressable (e.g. measuring a menu anchor). */
  onLayout?: PressableProps['onLayout'];
  /**
   * Callback with the underlying host node once mounted — for imperative
   * measurements (measureInWindow etc.) that need a native ref. Avoid unless
   * you truly need native measurements.
   */
  onRef?: (node: unknown) => void;
  testID?: string;
  /** Maps to hitSlop presets (sm/md/lg) to expand the touch target. */
  hitSlopSize?: keyof typeof hitSlop;
  /** Scale while pressed. Defaults to pressMotion.pressedScale (0.992). */
  pressedScale?: number;
}

/**
 * The restrained pressable primitive for the Alpine Instrument system.
 *
 * Behaviour:
 * - Scale compresses to pressedScale (0.992 max) for 80 ms, restores in 120 ms.
 * - Optional background/border emphasis via `pressedStyle`.
 * - Maximum translation is 1 px — no elevation, no bounce, no glow.
 * - Skipped entirely when the OS reports "reduce motion".
 * - Disabled controls never receive press handlers or haptics.
 *
 * Layout note: children render inside an Animated.View (column direction, for
 * the scale). A horizontal arrangement must therefore live on an inner View —
 * e.g. `flexDirection: 'row'` on the `style` prop alone will NOT lay children
 * out in a row (see ConversationCard for the reference pattern).
 */
export function AlpinePressable({
  children,
  onPress,
  onLongPress,
  disabled = false,
  haptic: hapticFeedback = 'none',
  pressedStyle,
  disabledStyle,
  style,
  accessibilityRole = 'button',
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  onLayout,
  onRef,
  testID,
  hitSlopSize,
}: AlpinePressableProps) {
  const handlePressIn = useCallback(() => {
    if (hapticFeedback === 'selection') haptics.selection();
    if (hapticFeedback === 'action') haptics.action();
  }, [hapticFeedback]);

  return (
    <Pressable
      ref={onRef}
      onPress={disabled ? undefined : onPress}
      onLongPress={disabled ? undefined : onLongPress}
      onPressIn={disabled ? undefined : handlePressIn}
      disabled={disabled}
      unstable_pressDelay={90}
      hitSlop={hitSlopSize ? hitSlop[hitSlopSize] : undefined}
      android_ripple={
        !disabled && Platform.OS === 'android'
          ? { color: 'rgba(17,17,19,0.08)', foreground: true, borderless: false }
          : undefined
      }
      style={({ pressed }) => [
        style,
        { overflow: 'hidden' },
        pressed && (pressedStyle ?? { opacity: 0.88 }),
        disabled && disabledStyle,
      ]}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, ...accessibilityState }}
      onLayout={onLayout}
      testID={testID}
    >
      {children}
    </Pressable>
  );
}
