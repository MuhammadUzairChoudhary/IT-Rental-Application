import React, { useCallback, useImperativeHandle, useRef, useState } from 'react';
import { View, Modal, Animated, TouchableWithoutFeedback, useWindowDimensions, type ViewStyle } from 'react-native';
import { useEdges } from '../../theme/edges';
import { useTheme } from '../../theme/ThemeContext';
import { spacing, radius } from '../../theme/spacing';
import { motionDuration, motionEasing, usePrefersReducedMotion } from '../../theme/motion';
import { z } from '../../theme/scale';

export interface BottomSheetRef {
  open: () => void;
  close: () => void;
}

interface BottomSheetProps {
  children: React.ReactNode;
  /** Kept for API compatibility — the sheet sizes to content up to maxHeight. */
  snapPoints?: number[];
  initialIndex?: number;
  testID?: string;
}

/**
 * Alpine bottom sheet.
 *
 * - Bottom entry, controlled backdrop, 240 ms slide (deliberate).
 * - Reduced motion: instant presentation, no slide.
 * - Drag handle affordance; safe-area aware; keyboard-safe via content scroll.
 * - `close()` is also wired to Android hardware back (Modal onRequestClose).
 */
export const BottomSheet = React.forwardRef<BottomSheetRef, BottomSheetProps>(function BottomSheet(
  { children, testID },
  ref,
) {
  const { colors } = useTheme();
  const insets = useEdges();
  const reducedMotion = usePrefersReducedMotion();
  const { height: windowHeight } = useWindowDimensions();
  const [isVisible, setIsVisible] = useState(false);
  const progress = useRef(new Animated.Value(0)).current;
  // Session token so a close that was superseded by a re-open never force-hides
  // the sheet (open() during a pending close animation).
  const sessionToken = useRef(0);

  const animateTo = useCallback(
    (toValue: number, onComplete?: () => void) => {
      Animated.timing(progress, {
        toValue,
        duration: reducedMotion ? motionDuration.instant : motionDuration.deliberate,
        easing: motionEasing.enter,
        useNativeDriver: true,
      }).start(onComplete);
    },
    [progress, reducedMotion],
  );

  const open = useCallback(() => {
    sessionToken.current += 1;
    setIsVisible(true);
    animateTo(1);
  }, [animateTo]);

  const close = useCallback(() => {
    const token = sessionToken.current;
    animateTo(0, () => {
      if (sessionToken.current === token) {
        setIsVisible(false);
      }
    });
  }, [animateTo]);

  useImperativeHandle(ref, () => ({ open, close }), [open, close]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [windowHeight, 0],
  });
  const backdropOpacity = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.5],
  });

  const sheetStyle: ViewStyle = {
    backgroundColor: colors.surfaceRaised,
    borderTopLeftRadius: z(radius.bottomSheet),
    borderTopRightRadius: z(radius.bottomSheet),
    paddingBottom: insets.bottom + z(spacing.lg),
    maxHeight: '80%',
    overflow: 'hidden',
    width: '100%',
    maxWidth: z(560),
    alignSelf: 'center',
  };

  return (
    <Modal
      visible={isVisible}
      animationType="none"
      transparent
      onRequestClose={close}
      testID={testID}
    >
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <TouchableWithoutFeedback onPress={close}>
          <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.textPrimary, opacity: backdropOpacity }} />
        </TouchableWithoutFeedback>
        <Animated.View style={[sheetStyle, { transform: [{ translateY }] }]} accessibilityViewIsModal>
          {/* Drag handle */}
          <View style={{ alignItems: 'center', paddingTop: z(spacing.md), paddingBottom: z(spacing.xs) }}>
            <View style={{ width: z(36), height: z(4), borderRadius: z(2), backgroundColor: colors.divider }} />
          </View>
          <View style={{ paddingHorizontal: z(spacing.lg) }}>{children}</View>
        </Animated.View>
      </View>
    </Modal>
  );
});
