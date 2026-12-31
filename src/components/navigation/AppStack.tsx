/**
 * The page stack on phones, moving like an iPhone: a new page slides over the
 * old one, and going back slides it off to the right while the page below drifts
 * back into place.
 *
 * Every page stays an ordinary view while it moves, so none can turn blank on
 * the way out, and the movement runs on the phone's animation thread.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, PanResponder, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';
import { createNavigatorFactory } from "expo-router/react-navigation";
import { withLayoutContext } from 'expo-router';
import { DURATION, usePages } from './pages';
import { colors } from '../../theme/colors';

/** How far the page underneath is pushed to the left, as a share of the width. */
const UNDER = -0.28;
const EASE = Easing.bezier(0.32, 0.72, 0, 1);

const move = (value: Animated.Value, toValue: number, duration = DURATION) =>
  Animated.timing(value, { toValue, duration, easing: EASE, useNativeDriver: true });

type CardProps = ReturnType<typeof usePages>['pages'][number] & {
  drag: Animated.Value;
  /** True for the page a swipe would uncover. */
  next: boolean;
  onBack?: () => void;
};

function Card({ node, background, sheet, closing, entering, above, top, next, drag, onBack }: CardProps) {
  const { width } = useWindowDimensions();
  const target = closing ? 1 : above ? UNDER : 0;
  const at = useRef(new Animated.Value(entering ? (sheet ? 0 : 1) : target)).current;
  const fade = useRef(new Animated.Value(entering && sheet ? 0 : 1)).current;

  useEffect(() => {
    // One frame later, so building a new page does not eat the start of its slide.
    const frame = requestAnimationFrame(() => {
      if (sheet) move(fade, closing ? 0 : 1, 200).start();
      else move(at, target).start();
    });
    return () => cancelAnimationFrame(frame);
  }, [at, fade, sheet, closing, target]);

  // iPhone's swipe from the left edge. Android has its own back gesture.
  const latest = useRef({ onBack, width });
  latest.current = { onBack, width };
  const swipe = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_e, g) =>
        Boolean(latest.current.onBack) && g.x0 < 28 && g.dx > 10 && g.dx > Math.abs(g.dy),
      onPanResponderMove: (_e, g) => drag.setValue(Math.max(g.dx, 0) / latest.current.width),
      onPanResponderRelease: (_e, g) => {
        if (g.dx > latest.current.width * 0.35 || g.vx > 0.5) latest.current.onBack?.();
        move(drag, 0).start();
      },
      onPanResponderTerminate: () => move(drag, 0).start(),
    }),
  ).current;

  // While a finger drags the top page, the one below follows it.
  const follow = top || closing ? drag : next ? Animated.multiply(drag, UNDER) : null;
  const place = (follow ? Animated.add(at, follow) : at) as Animated.Value;

  return (
    <Animated.View
      {...(Platform.OS === 'ios' && top && !sheet ? swipe.panHandlers : {})}
      pointerEvents={closing || above ? 'none' : 'auto'}
      accessibilityElementsHidden={closing || above > 0}
      importantForAccessibility={closing || above > 0 ? 'no-hide-descendants' : 'auto'}
      style={[
        StyleSheet.absoluteFill,
        sheet
          ? { opacity: fade }
          : {
              backgroundColor: background,
              opacity: above > 1 ? 0 : 1,
              transform: [{ translateX: place.interpolate({ inputRange: [-1, 1], outputRange: [-width, width] }) }],
            },
      ]}
    >
      {node}
      {sheet ? null : (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            styles.dim,
            { opacity: place.interpolate({ inputRange: [UNDER, 0], outputRange: [0.1, 0], extrapolate: 'clamp' }) },
          ]}
        />
      )}
    </Animated.View>
  );
}

function PhoneStack(props: any) {
  const { NavigationContent, navigation, pages } = usePages(props);
  const drag = useRef(new Animated.Value(0)).current;

  const open = pages.filter((page) => !page.closing);
  const next = open.length > 1 ? open[open.length - 2]!.key : null;

  return (
    <NavigationContent>
      <View style={styles.stack}>
        {pages.map(({ key, ...page }) => (
          <Card
            {...page}
            key={key}
            drag={drag}
            next={key === next}
            onBack={open.length > 1 ? () => navigation.goBack() : undefined}
          />
        ))}
      </View>
    </NavigationContent>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1, overflow: 'hidden' },
  dim: { backgroundColor: colors.textPrimary },
});

export const Stack = withLayoutContext(createNavigatorFactory(PhoneStack)().Navigator);

export const pageOptions = (background: string) => ({ background });

/** A screen that draws its own sheet over the page below. */
export const sheetOptions = { presentation: 'transparentModal' as const };
