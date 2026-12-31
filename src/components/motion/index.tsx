/**
 * The app's movement, in one place: springy taps, content that rises in, a pill
 * that slides between options, and sheets that come up over a fading backdrop.
 * All of it stands still when the phone asks for reduced motion.
 */
import React, { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

let reduced = false;
AccessibilityInfo.isReduceMotionEnabled?.()
  ?.then((on) => {
    reduced = Boolean(on);
  })
  ?.catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', (on) => {
  reduced = on;
});

const native = Platform.OS !== 'web';

export function spring(value: Animated.Value, toValue: number, speed: 'quick' | 'soft' = 'soft') {
  if (reduced) return Animated.timing(value, { toValue, duration: 0, useNativeDriver: native });
  return Animated.spring(value, {
    toValue,
    useNativeDriver: native,
    ...(speed === 'quick'
      ? { stiffness: 500, damping: 30, mass: 0.7 }
      : { stiffness: 260, damping: 30, mass: 0.9 }),
    overshootClamping: toValue === 0,
    restDisplacementThreshold: 0.001,
    restSpeedThreshold: 0.001,
  });
}

const timing = (value: Animated.Value, toValue: number, duration: number) =>
  Animated.timing(value, {
    toValue,
    duration: reduced ? 0 : duration,
    easing: toValue ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
    useNativeDriver: native,
  });

const pressTiming = (value: Animated.Value, toValue: number) =>
  Animated.timing(value, {
    toValue,
    duration: reduced ? 0 : 80,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: native,
  });

// ─── Taps ──────────────────────────────────────────────────────────────────

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * Centralized press feedback for all tappable elements:
 * - tab: nav tabs — no press animation (instant active state)
 * - card / chip / row / icon: soft pressed overlay (Android ripple), no scaling
 * - link: subtle fade, no scaling
 * - button: pressed color/overlay change with at most 0.98 scale over 80ms ease-out
 */
export type Feel = 'button' | 'icon' | 'card' | 'chip' | 'row' | 'link' | 'tab';

const FEEL: Record<Feel, { scale: number; fade: number; shade: number }> = {
  button: { scale: 0.98, fade: 0.9, shade: 1 },
  icon: { scale: 1, fade: 1, shade: 1 },
  card: { scale: 1, fade: 1, shade: 1 },
  chip: { scale: 1, fade: 1, shade: 1 },
  row: { scale: 1, fade: 1, shade: 1 },
  link: { scale: 1, fade: 0.65, shade: 0 },
  tab: { scale: 1, fade: 1, shade: 0 },
};

type TapProps = PressableProps & {
  /** For backdrops and other areas that should not move. */
  still?: boolean;
  feel?: Feel;
  /** Accepted so it can stand in for TouchableOpacity. */
  activeOpacity?: number;
};

/** A Pressable that answers the finger according to its `feel`. */
export const Tap = React.forwardRef<React.ComponentRef<typeof View>, TapProps>(function Tap(
  { still, feel = 'button', style, children, onPressIn, onPressOut, onTouchCancel, activeOpacity, ...rest },
  ref,
) {
  const held = useRef(new Animated.Value(0)).current;
  const [pressed, setPressed] = useState(false);
  const resolved = typeof style === 'function' ? style({ pressed, hovered: false } as never) : style;
  const moves = !still && !rest.disabled && feel !== 'tab';
  const { scale, fade, shade } = FEEL[feel];
  const between = (to: number) => held.interpolate({ inputRange: [0, 1], outputRange: [1, to] });

  const answer = [
    scale !== 1 && !reduced ? { transform: [{ scale: between(scale) }] } : null,
    fade !== 1 ? { opacity: between(fade) } : null,
  ];

  const baseRadius = StyleSheet.flatten(resolved)?.borderRadius;

  return (
    <AnimatedPressable
      ref={ref}
      unstable_pressDelay={90}
      {...rest}
      android_ripple={
        shade && moves && Platform.OS === 'android'
          ? { color: 'rgba(17,17,19,0.08)', foreground: true, borderless: false }
          : rest.android_ripple
      }
      onPressIn={
        rest.disabled
          ? undefined
          : (event) => {
              setPressed(true);
              if (moves) pressTiming(held, 1).start();
              onPressIn?.(event);
            }
      }
      onPressOut={
        rest.disabled
          ? undefined
          : (event) => {
              setPressed(false);
              if (moves) pressTiming(held, 0).start();
              onPressOut?.(event);
            }
      }
      onTouchCancel={(event) => {
        setPressed(false);
        if (moves) pressTiming(held, 0).start();
        onTouchCancel?.(event);
      }}
      style={[{ overflow: 'hidden' }, moves ? [resolved, ...answer] : resolved]}
    >
      {shade && moves && typeof children !== 'function' ? (
        <>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: 'rgba(17,17,19,0.06)',
                borderRadius: baseRadius,
                opacity: held,
              },
            ]}
          />
          {children}
        </>
      ) : (
        children
      )}
    </AnimatedPressable>
  );
});

// ─── Content rising in ─────────────────────────────────────────────────────

/** Fades and lifts its content in when it first appears. Give it a key to replay. */
export function Rise({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const value = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    const animation = timing(value, 1, 260);
    animation.start();
    return () => animation.stop();
  }, [value]);
  const translateY = value.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
  return <Animated.View style={[style, { opacity: value, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

// ─── Sliding pill ──────────────────────────────────────────────────────────

/**
 * Sits behind equally wide options and slides to the chosen one. Put it first
 * inside the row; `inset` and `gap` are the row's padding and gap.
 */
export function SlidingPill({
  index,
  count,
  inset,
  gap,
  style,
}: {
  index: number;
  count: number;
  inset: number;
  gap: number;
  style: StyleProp<ViewStyle>;
}) {
  const [width, setWidth] = useState(0);
  const value = useRef(new Animated.Value(index)).current;
  const item = width ? (width - inset * 2 - gap * (count - 1)) / count : 0;

  useEffect(() => {
    if (reduced) value.setValue(index);
    else spring(value, index).start();
  }, [index, value]);

  return (
    <View
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
    >
      {item > 0 ? (
        <Animated.View
          style={[
            style,
            {
              position: 'absolute',
              top: inset,
              bottom: inset,
              left: inset,
              width: item,
              transform: [{ translateX: Animated.multiply(value, item + gap) }],
            },
          ]}
        />
      ) : null}
    </View>
  );
}

// ─── Sheets ────────────────────────────────────────────────────────────────

export interface SheetRef {
  /** Slides the sheet away, then calls `done`. */
  dismiss: (done: () => void) => void;
}

interface FrameProps {
  onClose: () => void;
  children: React.ReactNode;
  /** 0 hidden, 1 shown. */
  progress: Animated.Value;
  backdrop?: string;
}

/** The backdrop and the moving panel. Dragging the panel's top edge down closes it. */
function Layers({ onClose, children, progress, backdrop = 'rgba(17,17,19,0.36)' }: FrameProps) {
  const { height } = useWindowDimensions();
  const drag = useRef(new Animated.Value(0)).current;
  const close = useRef(onClose);
  close.current = onClose;
  const [panelTop, setPanelTop] = useState(0);

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > 90 || g.vy > 0.8) close.current();
        else spring(drag, 0).start();
      },
      onPanResponderTerminate: () => spring(drag, 0).start(),
    }),
  ).current;

  const rise = progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });
  const child = React.Children.only(children) as React.ReactElement<{ onLayout?: (e: LayoutChangeEvent) => void }>;

  return (
    <View style={{ flex: 1 }}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: backdrop, opacity: progress }]}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      <Animated.View
        pointerEvents="box-none"
        style={{ flex: 1, justifyContent: 'flex-end', transform: [{ translateY: Animated.add(rise, drag) }] }}
      >
        {React.cloneElement(child, { onLayout: (e) => setPanelTop(e.nativeEvent.layout.y) })}
        {panelTop > 0 ? (
          <View
            {...pan.panHandlers}
            style={{ position: 'absolute', top: panelTop, alignSelf: 'center', width: 160, height: 28 }}
          />
        ) : null}
      </Animated.View>
    </View>
  );
}

/** A panel from the bottom in its own modal. Give it one child: the panel. */
export function Sheet({
  visible,
  onClose,
  children,
  backdrop,
  testID,
}: {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  backdrop?: string;
  testID?: string;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);
  // What was on screen, kept while it slides away.
  const last = useRef(children);
  if (visible) last.current = children;

  useEffect(() => {
    if (visible) {
      setMounted(true);
      if (reduced) progress.setValue(1);
      else spring(progress, 1).start();
    } else {
      timing(progress, 0, 220).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible, progress]);

  if (!visible && !mounted) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} testID={testID}>
      <Layers onClose={onClose} progress={progress} backdrop={backdrop}>
        {visible ? children : last.current}
      </Layers>
    </Modal>
  );
}

/** The same movement for a sheet that is a screen of its own. */
export const SheetScreen = React.forwardRef<SheetRef, { children: React.ReactNode; onClose: () => void }>(
  function SheetScreen({ children, onClose }, ref) {
    const progress = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (reduced) progress.setValue(1);
      else spring(progress, 1).start();
    }, [progress]);

    const dismiss = useCallback((done: () => void) => timing(progress, 0, 220).start(() => done()), [progress]);
    useImperativeHandle(ref, () => ({ dismiss }), [dismiss]);

    return (
      <Layers onClose={onClose} progress={progress}>
        {children}
      </Layers>
    );
  },
);

// ─── Changing content ──────────────────────────────────────────────────────

/** Softly brings its content in again whenever `id` changes. */
export function Fade({
  id,
  children,
  style,
}: {
  id: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = useRef(new Animated.Value(1)).current;
  const last = useRef(id);

  useLayoutEffect(() => {
    if (last.current === id) return;
    last.current = id;
    opacity.setValue(0.3);
    timing(opacity, 1, 220).start();
  }, [id, opacity]);

  return <Animated.View style={[style, { opacity }]}>{children}</Animated.View>;
}

/**
 * Steps of one sheet: the next one comes in from the right as the last leaves to
 * the left, and going back runs the other way. `order` says which way that is.
 */
export function Steps({ order, children, style }: { order: number; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const [width, setWidth] = useState(0);
  const progress = useRef(new Animated.Value(1)).current;
  const [leaving, setLeaving] = useState<{ node: React.ReactNode; way: number } | null>(null);
  const [shown, setShown] = useState(order);
  const last = useRef(children);

  // Decided while drawing, so the new step is never seen in place first.
  if (order !== shown) {
    setShown(order);
    setLeaving({ node: last.current, way: order > shown ? 1 : -1 });
    progress.setValue(0);
  }

  useLayoutEffect(() => {
    last.current = children;
  });

  useEffect(() => {
    if (!leaving) return;
    Animated.timing(progress, {
      toValue: 1,
      duration: reduced ? 0 : 320,
      easing: Easing.bezier(0.32, 0.72, 0, 1),
      useNativeDriver: native,
    }).start(({ finished }) => finished && setLeaving(null));
  }, [leaving, progress]);

  const slide = (from: number, to: number) => ({
    transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [from, to] }) }],
  });

  return (
    // Cut off only while sliding, so that shadows are whole the rest of the time.
    <View style={[style, { overflow: leaving ? 'hidden' : 'visible' }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {leaving ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, slide(0, -leaving.way * width)]}>
          {leaving.node}
        </Animated.View>
      ) : null}
      <Animated.View key={shown} style={[{ flexGrow: 1 }, leaving ? slide(leaving.way * width, 0) : null]}>
        {children}
      </Animated.View>
    </View>
  );
}

/**
 * The blue "being typed in / open" look, faded over a white control. Put it first
 * inside the control; the control keeps its own white fill underneath.
 */
export function ActiveFill({ on, fill, radius = 999 }: { on: boolean; fill: ViewStyle; radius?: number }) {
  const value = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(value, {
      toValue: on ? 1 : 0,
      duration: reduced ? 0 : 280,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: native,
    }).start();
  }, [on, value]);
  return (
    <Animated.View
      pointerEvents="none"
      // One point out on every side, so its border lies over the white one.
      style={[fill, { position: 'absolute', zIndex: -1, top: -1, right: -1, bottom: -1, left: -1, borderRadius: radius, opacity: value }]}
    />
  );
}
