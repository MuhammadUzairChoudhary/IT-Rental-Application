import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, View, Text } from 'react-native';
import { Tap as TouchableOpacity, spring } from '../motion';
import { router } from 'expo-router';
import { Icon, type IconName } from '../../features/market/Icon';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { fontFamilies } from '../../theme/typography';
import { haptics } from '../../services/feedback/haptics';
import { z } from '../../theme/scale';
import { glass, shadows } from '../../theme/figma';
import { Glass } from './Glass';
import { useTabBarGap } from './tabBarSpace';

/** Matches the notification-bell red dot and the unread bubble on chat cards. */
const UNREAD_RED = '#EF4444';
const TAB_BLUE = '#1D4ED8';
const TAB_GREY = '#636366';

export type TabKey = 'discover' | 'rentals' | 'inbox' | 'listings';

const TAB_CONFIG: { key: TabKey; label: string; icon: IconName; badgeNoun: string }[] = [
  { key: 'discover', label: 'Explore', icon: 'magnifyingglass', badgeNoun: 'updates' },
  { key: 'rentals', label: 'Rentals', icon: 'calendar', badgeNoun: 'rentals need attention' },
  { key: 'inbox', label: 'Chat', icon: 'message', badgeNoun: 'unread messages' },
  { key: 'listings', label: 'Listings', icon: 'shop', badgeNoun: 'listings need attention' },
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
  const formatBadge = (count: number) => (count > 9 ? '9+' : String(count));

  const focusedName = state.routes[state.index]?.name ?? '';

  // One pill behind the tabs that slides to the lit one.
  const [width, setWidth] = useState(0);
  const lit: TabKey | undefined = TAB_CONFIG.find((c) => focusedName.startsWith(c.key))?.key;
  const at = TAB_CONFIG.findIndex((c) => c.key === lit);
  // Four tabs and the add button, spread evenly; the button sits after the second tab.
  const space = (width - 2 - 2 * z(10) - 4 * z(68) - z(48)) / 4;
  const litAt = width && at >= 0 ? z(10) + at * (z(68) + space) + (at >= 2 ? z(48) + space : 0) : undefined;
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
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: z(16),
        paddingBottom: gap,
        alignItems: 'center',
      }}
    >
      <View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{
          width: '100%',
          maxWidth: z(420),
          height: z(68),
          borderRadius: z(999),
          // In the browser the fill and blur are one layer; phones stack them below.
          backgroundColor: Platform.OS === 'web' ? 'rgba(255,255,255,0.84)' : 'transparent',
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.85)',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: z(10),
          paddingVertical: z(8),
          ...shadows.tabBar,
          ...glass(12),
        }}
      >
        <Glass radius={z(34)} fill="rgba(255,255,255,0.84)" />
        {litAt !== undefined ? (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              top: z(7),
              width: z(68),
              height: z(52),
              borderRadius: z(26),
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
            if (focusedName !== route.name && !event.defaultPrevented) {
              navigation.navigate(route.name);
              haptics.selection();
            }
          };

          const badgeCount = badgeCounts?.[config.key] ?? 0;
          const badgeLabel = badgeCount > 0 ? `, ${formatBadge(badgeCount)} ${config.badgeNoun}` : '';
          const tint = isFocused ? TAB_BLUE : TAB_GREY;

          return (
            <React.Fragment key={route.key}>
              <TouchableOpacity feel="icon"
                onPress={onPress}
                onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
                accessibilityRole="tab"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={`${descriptor?.options?.tabBarAccessibilityLabel ?? config.label}${badgeLabel}`}
                activeOpacity={0.7}
                style={{ width: z(68), height: z(52) }}
              >
                <View
                  style={{
                    width: z(68),
                    height: z(52),
                    borderRadius: z(999),
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: z(3),
                  }}
                >
                  <View>
                    <Icon name={config.icon} color={tint} />
                    {badgeCount > 0 && (
                      <View
                        style={{
                          position: 'absolute',
                          top: z(-4),
                          right: z(-8),
                          minWidth: z(16),
                          height: z(16),
                          paddingHorizontal: z(4),
                          borderRadius: z(8),
                          backgroundColor: UNREAD_RED,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: z(9), color: '#FFFFFF' }}>
                          {formatBadge(badgeCount)}
                        </Text>
                      </View>
                    )}
                  </View>
                  <Text numberOfLines={1} style={{ fontFamily: isFocused ? fontFamilies.inter.bold : fontFamilies.inter.medium, fontSize: z(10), color: tint }}>
                    {config.label}
                  </Text>
                </View>
              </TouchableOpacity>
              {config.key === 'rentals' && (
                <TouchableOpacity feel="icon"
                  onPress={() => {
                    haptics.selection();
                    router.push('/owner/listing/new');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Create listing"
                  activeOpacity={0.85}
                  style={{ width: z(48), height: z(48) }}
                >
                  <View
                    style={{
                      width: z(48),
                      height: z(48),
                      borderRadius: z(24),
                      borderWidth: 1,
                      borderColor: 'rgba(255,255,255,0.4)',
                      backgroundColor: 'rgba(29,78,216,0.92)',
                      ...shadows.addButton,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name="plus" color="#FFFFFF" />
                  </View>
                </TouchableOpacity>
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}
