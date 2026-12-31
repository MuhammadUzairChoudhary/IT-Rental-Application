import React, { useEffect, useRef, useState } from 'react';
import { Animated, Keyboard, Platform, View, Text } from 'react-native';
import { Tap as TouchableOpacity, spring } from '../motion';
import { router, useSegments } from 'expo-router';
import { Icon, type IconName } from '../../features/market/Icon';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { fontFamilies } from '../../theme/typography';
import { haptics } from '../../services/feedback/haptics';
import { z } from '../../theme/scale';
import { glass, shadows } from '../../theme/figma';
import { Glass } from './Glass';
import { useTabBarGap } from './tabBarSpace';
import { colors } from '../../theme/colors';

/** Matches the notification-bell red dot and the unread bubble on chat cards. */
const UNREAD_RED = colors.error;
const TAB_BLUE = colors.accent;
const TAB_GREY = colors.textSecondary;

export type TabKey = 'discover' | 'rentals' | 'inbox' | 'listings';

const TAB_CONFIG: { key: TabKey; label: string; icon: IconName; badgeNoun: string }[] = [
  { key: 'discover', label: 'Explore', icon: 'magnifyingglass', badgeNoun: 'updates' },
  { key: 'rentals', label: 'Rentals', icon: 'bag', badgeNoun: 'rentals need attention' },
  { key: 'inbox', label: 'Chat', icon: 'message', badgeNoun: 'unread messages' },
  { key: 'listings', label: 'Listings', icon: 'tag', badgeNoun: 'listings need attention' },
];

interface CustomTabBarProps extends BottomTabBarProps {
  /**
   * Actionable badge counts per tab. Hidden when zero/absent.
   * Wire from real data (unread messages, rentals needing action) — never from promotion.
   */
  badgeCounts?: Partial<Record<TabKey, number>>;
}

export function CustomTabBar({ state, descriptors, navigation, badgeCounts }: CustomTabBarProps) {
  const gap = useTabBarGap();
  const segments = useSegments();
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subShow = Keyboard.addListener(showEvent, () => setKeyboardOpen(true));
    const subHide = Keyboard.addListener(hideEvent, () => setKeyboardOpen(false));
    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);
  const isTabScreen = ((segments as string[]).length === 0 || segments[0] === '(tabs)') && !keyboardOpen;
  const slideY = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(slideY, {
      toValue: isTabScreen ? 0 : z(120),
      duration: 220,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [isTabScreen, slideY]);

  const focusedName = state.routes[state.index]?.name ?? '';

  // Four equal-width tabs and a centered 48px add button.
  const [width, setWidth] = useState(0);
  const lit: TabKey | undefined = TAB_CONFIG.find((c) => focusedName.startsWith(c.key))?.key;
  const at = TAB_CONFIG.findIndex((c) => c.key === lit);
  const innerWidth = Math.max(0, width - 2 - 2 * z(10) - z(48));
  const tabWidth = innerWidth / 4;
  const litAt = width && at >= 0 ? z(10) + at * tabWidth + (at >= 2 ? z(48) : 0) : undefined;
  const pill = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);
  useEffect(() => {
    if (litAt === undefined) return;
    if (placed.current) spring(pill, litAt).start();
    else pill.setValue(litAt);
    placed.current = true;
  }, [litAt, pill]);

  return (
    // No strip behind the bar: it floats over the screen, which scrolls under it.
    <Animated.View
      pointerEvents={isTabScreen ? 'box-none' : 'none'}
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: z(12),
        paddingBottom: Math.max(gap, z(12)),
        alignItems: 'center',
        transform: [{ translateY: slideY }],
      }}
    >
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{
          width: '100%',
          maxWidth: z(420),
          height: z(64),
          borderRadius: z(999),
          // In the browser the fill and blur are one layer; phones stack them below.
          backgroundColor: Platform.OS === 'web' ? 'rgba(255,255,255,0.96)' : 'transparent',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.98)',
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: z(10),
          ...shadows.tabBar,
          ...glass(12),
        }}
      >
        <Glass radius={z(34)} fill="rgba(255,255,255,0.96)" />
        {litAt !== undefined ? (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              top: z(6),
              width: tabWidth,
              height: z(50),
              borderRadius: z(25),
              backgroundColor: 'rgba(29,78,216,0.12)',
              transform: [{ translateX: pill }],
            }}
          />
        ) : null}
        {state.routes.map((route) => {
          const descriptor = descriptors[route.key];
          const config = TAB_CONFIG.find((c) => route.name.startsWith(c.key));
          if (!config) return null;

          const isFocused = focusedName === route.name;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            haptics.selection();
            if (focusedName !== route.name && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const badgeCount = badgeCounts?.[config.key] ?? 0;
          const badgeLabel = badgeCount > 0 ? `, ${badgeCount} ${config.badgeNoun}` : '';
          const tint = isFocused ? TAB_BLUE : TAB_GREY;

          return (
            <React.Fragment key={route.key}>
              <TouchableOpacity feel="tab"
                onPress={onPress}
                onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
                accessibilityRole="tab"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={`${descriptor?.options?.tabBarAccessibilityLabel ?? config.label}${badgeLabel}`}
                activeOpacity={0.7}
                style={{ flex: 1, height: z(50), borderRadius: z(25) }}
              >
                <View
                  style={{
                    flex: 1,
                    height: z(50),
                    borderRadius: z(25),
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: z(3),
                  }}
                >
                  <View>
                    <Icon name={config.icon} color={tint} />
                    {badgeCount > 0 && (
                      <View
                        testID={`tab-dot-${config.key}`}
                        style={{
                          position: 'absolute',
                          top: z(-2),
                          right: z(-4),
                          width: z(10),
                          height: z(10),
                          borderRadius: z(5),
                          backgroundColor: UNREAD_RED,
                          borderWidth: 1.5,
                          borderColor: colors.surface,
                        }}
                      />
                    )}
                  </View>
                  <Text numberOfLines={1} style={{ fontFamily: isFocused ? fontFamilies.inter.bold : fontFamilies.inter.semiBold, fontSize: z(10), color: tint }}>
                    {config.label}
                  </Text>
                </View>
              </TouchableOpacity>
              {config.key === 'rentals' && (
                <View style={[{ width: z(48), height: z(48), borderRadius: z(24) }, shadows.addButton]}>
                  <TouchableOpacity feel="button"
                    onPress={() => {
                      haptics.selection();
                      router.push('/owner/listing/new');
                    }}
                    accessibilityRole="button"
                    accessibilityLabel="Create listing"
                    activeOpacity={0.85}
                    style={{ width: z(48), height: z(48), borderRadius: z(24) }}
                  >
                    <View
                      style={{
                        width: z(48),
                        height: z(48),
                        borderRadius: z(24),
                        borderWidth: 1,
                        borderColor: 'rgba(255,255,255,0.4)',
                        backgroundColor: 'rgba(29,78,216,0.92)',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon name="plus" color={colors.surface} />
                    </View>
                  </TouchableOpacity>
                </View>
              )}
            </React.Fragment>
          );
        })}
      </View>
    </Animated.View>
  );
}
