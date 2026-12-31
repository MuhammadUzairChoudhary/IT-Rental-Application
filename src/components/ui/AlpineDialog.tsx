import { spring } from '../motion';
import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Animated, Text, TouchableWithoutFeedback, type ViewStyle } from 'react-native';
import { Tap as Pressable } from '../motion';
import { spacing } from '../../theme/spacing';
import { fontFamilies } from '../../theme/typography';
import { glass, shadows } from '../../theme/figma';
import { motionDuration, motionEasing, usePrefersReducedMotion } from '../../theme/motion';
import { haptics } from '../../services/feedback/haptics';
import { createStyles, z } from '../../theme/scale';
import { colors } from '../../theme/colors';

interface AlpineDialogProps {
  visible: boolean;
  title: string;
  /** Explains what happens and the consequences before the user confirms. */
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  cancelLabel?: string;
  onCancel?: () => void;
  /**
   * Destructive confirmation (difficult or impossible to reverse):
   * error palette, warning haptic, no celebratory motion.
   */
  destructive?: boolean;
  testID?: string;
}

/**
 * Alpine dialog — for destructive confirmation and short irreversible choices only.
 *
 * Rules (INTERACTION_SYSTEM.md §12):
 * - Never used for long forms or lengthy policy content (use BottomSheet).
 * - Explains consequences before confirming; explicit labels ("Cancel Rental", never "OK").
 * - Controlled backdrop, 240 ms enter (reduced motion: instant), no elastic overshoot.
 * - Warning haptic fires exactly once per open; haptics are never the only feedback
 *   (title + message carry the meaning).
 * - Android hardware back dismisses (onRequestClose → onCancel).
 */
export function AlpineDialog({
  visible,
  title,
  message,
  confirmLabel,
  onConfirm,
  cancelLabel = 'Cancel',
  onCancel,
  destructive = false,
  testID,
}: AlpineDialogProps) {
  const reducedMotion = usePrefersReducedMotion();
  const progress = useRef(new Animated.Value(0)).current;
  // Previous-visibility tracker. Initialized to false so a first render with
  // visible=true is treated as an opening transition.
  const wasVisible = useRef(false);
  const [mounted, setMounted] = useState(visible);
  // The words stay while it fades out.
  const words = { title, message, confirmLabel, cancelLabel, destructive };
  const last = useRef(words);
  if (visible) last.current = words;
  const shown = last.current;

  useEffect(() => {
    // Animate + haptic only on a false → true transition, never on re-renders
    // while the dialog is already open (e.g. reduce-motion setting changes).
    const isOpening = visible && !wasVisible.current;
    wasVisible.current = visible;
    if (!visible) {
      Animated.timing(progress, { toValue: 0, duration: 160, easing: motionEasing.exit, useNativeDriver: true }).start(
        ({ finished }) => finished && setMounted(false),
      );
      return;
    }
    setMounted(true);
    if (!isOpening) return;

    progress.setValue(0);
    if (reducedMotion) progress.setValue(1);
    else spring(progress, 1, 'quick').start();
    if (destructive) {
      haptics.warning();
    }
  }, [visible, progress, reducedMotion, destructive]);

  if (!visible && !mounted) return null;

  const backdropOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.5],
  });
  const dialogScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1],
  });
  const dialogOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  const cardStyle: ViewStyle = {
    width: '100%',
    maxWidth: z(340),
    padding: z(20),
    gap: z(12),
    borderRadius: z(20),
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: 'rgba(255,255,255,0.94)',
    ...shadows.overlay,
    ...glass(12),
  };

  return (
    <Modal
      visible
      transparent
      animationType="none"
      // Android requires a back handler; default to a no-op when onCancel is omitted.
      onRequestClose={onCancel ?? (() => {})}
      testID={testID}
    >
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: z(spacing.lg) }}>
        <TouchableWithoutFeedback onPress={onCancel} accessibilityRole="button" accessibilityLabel="Dismiss">
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: colors.textPrimary,
              opacity: backdropOpacity,
            }}
          />
        </TouchableWithoutFeedback>
        <Animated.View
          style={[cardStyle, { opacity: dialogOpacity, transform: [{ scale: dialogScale }] }]}
          accessibilityViewIsModal
          accessibilityRole="alert"
        >
          <Text style={s.title}>{shown.title}</Text>
          <Text style={s.message}>{shown.message}</Text>
          <View style={s.actions}>
            {onCancel && (
              <Pressable onPress={onCancel} style={[s.action, s.cancel]} accessibilityRole="button">
                <Text style={s.cancelText}>{shown.cancelLabel}</Text>
              </Pressable>
            )}
            <Pressable onPress={onConfirm} style={[s.action, shown.destructive ? s.danger : s.confirm]} accessibilityRole="button">
              <Text style={s.confirmText}>{shown.confirmLabel}</Text>
            </Pressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = createStyles({
  title: { fontFamily: fontFamilies.inter.bold, fontSize: 16, lineHeight: 22, color: colors.textPrimary },
  message: { fontFamily: fontFamilies.inter.regular, fontSize: 14, lineHeight: 19, color: colors.textSecondary },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, height: 44, padding: 10, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cancel: { backgroundColor: colors.surfaceSunken },
  confirm: { backgroundColor: colors.accent },
  danger: { backgroundColor: colors.error },
  cancelText: { fontFamily: fontFamilies.inter.semiBold, fontSize: 14, lineHeight: 19, color: colors.textPrimary },
  confirmText: { fontFamily: fontFamilies.inter.bold, fontSize: 14, lineHeight: 19, color: colors.surface },
});
