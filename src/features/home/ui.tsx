/**
 * Shared pieces of the Explore and Browse screens, measured from the Figma
 * "Final" page. The design is light only, so these colours are fixed.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useScrollToTop } from "expo-router/react-navigation";
import { ActiveFill, Tap as Pressable } from '../../components/motion';
import { router } from 'expo-router';
import { Icon, type IconName } from '../market/Icon';
import { SvgXml } from 'react-native-svg';
import { useEdges } from '../../theme/edges';
import { ob, font } from '../onboarding/ui';
import { CityPicker } from '../../components/ui/CityPicker';
import { useLocationStore } from '../../stores/useLocationStore';
import { RoundButton, page, shadow } from '../market/ui';
import type { GearCategory } from '../../types/gear';
import { createStyles, z } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';
import { useTabBarSpace } from '../../components/ui/tabBarSpace';
import { colors } from '../../theme/colors';

const LOGO = `<svg width="80" height="30.0855" viewBox="0 0 80 30.0855" fill="none" xmlns="http://www.w3.org/2000/svg"><g><path d="M6.83759 4.10256H48.5812C49.1119 4.10256 49.6354 4.22613 50.1101 4.46349C50.5848 4.70085 50.9978 5.04548 51.3162 5.47008L58.4957 15.0427L51.3162 24.6154C50.9978 25.04 50.5848 25.3846 50.1101 25.622C49.6354 25.8593 49.1119 25.9829 48.5812 25.9829H6.83759C5.74952 25.9829 4.70602 25.5507 3.93664 24.7813C3.16726 24.0119 2.73503 22.9684 2.73503 21.8803V8.20512C2.73503 7.11705 3.16726 6.07355 3.93664 5.30417C4.70602 4.53479 5.74952 4.10256 6.83759 4.10256ZM48.2393 15.0427C48.2393 15.4961 48.4194 15.9309 48.74 16.2515C49.0605 16.572 49.4953 16.7521 49.9487 16.7521C50.4021 16.7521 50.8369 16.572 51.1574 16.2515C51.478 15.9309 51.6581 15.4961 51.6581 15.0427C51.6581 14.5894 51.478 14.1546 51.1574 13.834C50.8369 13.5134 50.4021 13.3333 49.9487 13.3333C49.4953 13.3333 49.0605 13.5134 48.74 13.834C48.4194 14.1546 48.2393 14.5894 48.2393 15.0427Z" fill-rule="evenodd" clip-rule="evenodd" fill="${colors.accent}"/><path d="M9.9694 21.012V9.0735H14.6258C15.5352 9.0735 16.3067 9.23419 16.9403 9.55556C17.5762 9.87464 18.0617 10.3259 18.3968 10.9094C18.7295 11.4906 18.8959 12.1744 18.8959 12.9607C18.8959 13.7447 18.7272 14.4217 18.3899 14.9915C18.0503 15.559 17.558 15.9943 16.913 16.2974C16.2703 16.5983 15.4896 16.7487 14.5711 16.7487H11.4121V14.7692H14.1779C14.6794 14.7692 15.0908 14.702 15.4121 14.5675C15.7312 14.4308 15.9717 14.2268 16.1335 13.9556C16.293 13.6866 16.3728 13.355 16.3728 12.9607C16.3728 12.5527 16.293 12.212 16.1335 11.9385C15.9717 11.6627 15.7301 11.453 15.4087 11.3094C15.0851 11.1658 14.6725 11.094 14.1711 11.094H12.4138V21.012H9.9694ZM16.6121 21.012L13.7062 15.5795H16.3557L19.3232 21.012H16.6121ZM24.5745 21.1897C23.6606 21.1897 22.8731 21.0028 22.2121 20.6291C21.5489 20.2553 21.0395 19.7231 20.6839 19.0325C20.3284 18.3442 20.1506 17.5271 20.1506 16.5812C20.1506 15.6581 20.3272 14.849 20.6805 14.1538C21.0338 13.4587 21.5329 12.9162 22.1779 12.5265C22.8252 12.1368 23.5842 11.9419 24.4549 11.9419C25.0429 11.9419 25.5899 12.0353 26.0959 12.2222C26.6042 12.4091 27.0509 12.6906 27.4361 13.0667C27.819 13.445 28.1187 13.9168 28.3352 14.4821C28.5517 15.0473 28.66 15.7151 28.66 16.4855V17.159H21.1352V15.6513H27.4839L26.3626 16.0513C26.3626 15.5863 26.2908 15.1818 26.1472 14.8376C26.0059 14.4934 25.795 14.2268 25.5147 14.0376C25.2344 13.8484 24.8891 13.7538 24.4788 13.7538C24.0617 13.7538 23.7073 13.8496 23.4156 14.041C23.1261 14.2325 22.9062 14.4934 22.7557 14.8239C22.6053 15.1521 22.5301 15.5271 22.5301 15.9487V17.0154C22.5301 17.5328 22.6167 17.9681 22.7899 18.3214C22.9654 18.6724 23.2093 18.9368 23.5215 19.1145C23.8338 19.29 24.1985 19.3778 24.6156 19.3778C24.8982 19.3778 25.1546 19.3379 25.3848 19.2581C25.6127 19.1783 25.8087 19.0598 25.9728 18.9026C26.1346 18.743 26.2589 18.5493 26.3455 18.3214L28.5232 18.7282C28.3797 19.2205 28.1289 19.6524 27.7711 20.0239C27.4133 20.3954 26.9666 20.6826 26.4309 20.8855C25.893 21.0883 25.2742 21.1897 24.5745 21.1897ZM32.5438 15.8291V21.012H30.1403V12.0547H32.407L32.448 14.2906H32.3044C32.5392 13.543 32.8948 12.9641 33.3711 12.5538C33.8497 12.1459 34.4685 11.9419 35.2275 11.9419C35.8475 11.9419 36.3888 12.0764 36.8515 12.3453C37.3119 12.6165 37.6697 13.004 37.925 13.5077C38.178 14.0137 38.3044 14.6165 38.3044 15.3162V21.012H35.901V15.7333C35.901 15.1772 35.7574 14.7419 35.4703 14.4274C35.1854 14.1105 34.7888 13.9521 34.2805 13.9521C33.9455 13.9521 33.6458 14.0262 33.3814 14.1744C33.117 14.3202 32.9107 14.5322 32.7626 14.8103C32.6167 15.0883 32.5438 15.4279 32.5438 15.8291ZM44.6395 12.0547V13.8872H39.3267V12.0547H44.6395ZM40.5609 9.92137H42.9643V18.3932C42.9643 18.6758 43.0269 18.8855 43.1523 19.0222C43.2777 19.1567 43.4873 19.2239 43.7814 19.2239C43.8725 19.2239 44.0013 19.2125 44.1677 19.1897C44.3318 19.1647 44.4571 19.1419 44.5438 19.1214L44.8856 20.9231C44.619 21.0028 44.3534 21.0598 44.0891 21.094C43.8247 21.1259 43.5728 21.1419 43.3335 21.1419C42.4355 21.1419 41.7483 20.9219 41.272 20.482C40.7979 20.0444 40.5609 19.4177 40.5609 18.6017V9.92137Z" fill="white"/><path d="M65.4529 9.0735V21.012H63.0085V9.0735H65.4529ZM66.9709 11.1009V9.0735H76.7247V11.1009H73.0768V21.012H70.6256V11.1009H66.9709Z" fill="${colors.textPrimary}"/></g></svg>`;

interface Tile {
  label: string;
  icon: IconName;
  slug: string;
}

const ROWS: Tile[][] = [
  [
    { label: 'Laptops', icon: 'laptopcomputer', slug: 'laptops' },
    { label: 'Monitors', icon: 'display', slug: 'monitors' },
    { label: 'Cameras', icon: 'camera', slug: 'cameras' },
    { label: 'Printers', icon: 'printer', slug: 'printers' },
    { label: 'Projectors', icon: 'projector', slug: 'projectors' },
    { label: 'Microphones', icon: 'microphone', slug: 'microphones' },
    { label: 'Desktops', icon: 'display', slug: 'desktops' },
    { label: 'Servers', icon: 'externaldrive', slug: 'servers' },
    { label: 'Components', icon: 'laptopcomputer', slug: 'components' },
  ],
  [
    { label: 'Tablets', icon: 'ipad', slug: 'tablets' },
    { label: 'Keyboards', icon: 'keyboard', slug: 'keyboards' },
    { label: 'Mouse', icon: 'magicmouse', slug: 'mouse' },
    { label: 'Networking', icon: 'wifi', slug: 'networking' },
    { label: 'Storage', icon: 'externaldrive', slug: 'storage' },
    { label: 'Security', icon: 'shield', slug: 'security' },
    { label: 'Audio', icon: 'microphone', slug: 'audio-video' },
    { label: 'Power', icon: 'externaldrive', slug: 'power' },
    { label: 'Cables', icon: 'arrowUpRight', slug: 'cables' },
  ],
];

const MAX_WIDTH = 1200;
const GAP = z(12);

/**
 * Phones get the Figma layout, with rows that scroll sideways. From tablet width
 * up there is room to lay everything out as a grid instead.
 */
export function useHomeGrid() {
  const { width } = useWindowDimensions();
  const wide = width >= 700;
  // On web the window width includes the scrollbar, which the grid cannot use.
  const scrollbar = Platform.OS === 'web' ? 17 : 0;
  const frame = Math.min(width - scrollbar, MAX_WIDTH);
  const extra = wide ? z(11) : 0;
  // Room between the side margins (21 on each side, plus the extra when wide).
  const inner = frame - 2 * (z(20) + extra);
  const columnWidth = (columns: number) => Math.floor((inner - GAP * (columns - 1)) / columns) - 1;
  return { wide, extra, inner, columnWidth };
}

export function HomeLayout({
  back,
  right,
  stickyHeader,
  children,
}: {
  back?: boolean;
  /** Replaces the city picker at the top right. */
  right?: React.ReactNode;
  /** Optional single sticky band (e.g. compact search bar on Home). */
  stickyHeader?: React.ReactNode;
  children: React.ReactNode;
}) {
  const insets = useEdges();
  const { extra } = useHomeGrid();
  const tabBarSpace = useTabBarSpace();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  // The sticky band is as wide as the page until it reaches the top, then draws in.
  const [stuck, setStuck] = useState(false);
  const [stickAt, setStickAt] = useState(z(52));
  const drawn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(drawn, { toValue: stuck ? 1 : 0, duration: 180, useNativeDriver: false }).start();
  }, [stuck, drawn]);
  const inset = drawn.interpolate({ inputRange: [0, 1], outputRange: [0, z(32)] });
  if (stickyHeader) {
    return (
      <View style={[home.root, { paddingTop: insets.top }]}>
        <ScrollView
          ref={scrollRef}
          style={home.scroll}
          stickyHeaderIndices={[1]}
          // No alignItems here: on web it would shrink the sticky band to its contents.
          contentContainerStyle={{ paddingBottom: back ? z(40) : tabBarSpace }}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={(e) => setStuck(e.nativeEvent.contentOffset.y >= stickAt)}
        >
          <View
            style={[home.frame, home.centred, { paddingHorizontal: extra, marginBottom: z(12) }]}
            onLayout={(e) => setStickAt(e.nativeEvent.layout.height + z(12))}
          >
            <Header back={back} right={right} />
          </View>
          <View style={home.stickyWrap}>
            {/* Centred by itself: Android gives the outer view's style to its own wrapper. */}
            <View style={[home.stickyInner, { paddingHorizontal: extra }]}>
              <Animated.View style={{ paddingHorizontal: inset }}>{stickyHeader}</Animated.View>
            </View>
          </View>
          <View style={[home.frame, home.centred, { paddingHorizontal: extra, marginTop: z(12) }]}>{children}</View>
        </ScrollView>
      </View>
    );
  }
  return (
    <View style={home.root}>
      <ScrollView
        ref={scrollRef}
        style={home.scroll}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: back ? z(40) : tabBarSpace, alignItems: 'center' }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[home.frame, { paddingHorizontal: extra }]}>
          <Header back={back} right={right} />
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

function Header({ back, right }: { back?: boolean; right?: React.ReactNode }) {
  const { city, setCity } = useLocationStore();
  const [picking, setPicking] = useState(false);
  return (
    <View style={home.header}>
      <CityPicker visible={picking} selected={city} onSelect={setCity} onClose={() => setPicking(false)} />
      {back ? (
        <RoundButton
          icon="chevronLeft"
          label="Back"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/discover'))}
        />
      ) : (
        <SvgXml xml={LOGO} width={z(80)} height={z(30)} accessibilityLabel="Rent IT" />
      )}
      {right ?? (
        <Pressable feel="chip"
          onPress={() => setPicking(true)}
          style={home.city}
          accessibilityRole="button"
          accessibilityLabel={`Location: ${city ?? 'All cities'}. Tap to change`}
        >
          <ActiveFill on={picking} fill={home.cityOpen} />
          <Icon name="location" box={16} color={ob.blue} />
          <Text style={[home.cityText, picking && { color: ob.blue }]}>{city ?? 'All cities'}</Text>
          <Icon name={picking ? 'chevronUp' : 'chevronDown'} box={14} color={picking ? ob.blue : ob.text} />
        </Pressable>
      )}
    </View>
  );
}

/** A heading with an optional "See all" at its right. */
export function SectionTitle({ title, onSeeAll, large }: { title: string; onSeeAll?: () => void; large?: boolean }) {
  return (
    <View style={home.section}>
      <Text style={[home.heading, { paddingHorizontal: 0 }, large && home.headingLarge]}>{title}</Text>
      {onSeeAll ? (
        <Pressable feel="link" onPress={onSeeAll} hitSlop={8} style={home.seeAll} accessibilityRole="button" accessibilityLabel={`See all: ${title}`}>
          <Text style={home.seeAllText}>See all</Text>
          <Icon name="chevronRight" box={13} color={ob.blue} />
        </Pressable>
      ) : null}
    </View>
  );
}

/** `single` keeps to one sideways row, as on the Browse page. */
export function Categories({
  title = 'Browse by category',
  single,
  onSeeAll,
  large,
}: {
  large?: boolean;
  title?: string;
  single?: boolean;
  onSeeAll?: () => void;
}) {
  const { wide, inner, columnWidth } = useHomeGrid();
  const tileWidth = wide ? columnWidth(inner >= 1000 ? 12 : 6) : z(80);
  const rows = single ? [ROWS.flat()] : ROWS;

  const renderTile = (tile: Tile) => (
    <Pressable feel="chip"
      key={tile.label}
      style={({ pressed }) => [home.tile, { width: tileWidth }, pressed && home.tileOn]}
      accessibilityRole="button"
      accessibilityLabel={tile.label}
      onPress={() => router.push({ pathname: '/category/[slug]', params: { slug: tile.slug } })}
    >
      {({ pressed }) => (
        <>
          <Icon name={tile.icon} color={pressed ? ob.blue : ob.secondary} />
          <Text style={[home.tileText, pressed && home.tileTextOn]} numberOfLines={1}>
            {tile.label}
          </Text>
        </>
      )}
    </Pressable>
  );

  return (
    <View style={{ gap: z(10) }}>
      <SectionTitle title={title} onSeeAll={onSeeAll} large={large} />
      {wide ? (
        <View style={home.grid}>{ROWS.flat().map(renderTile)}</View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={home.scrollerBox} contentContainerStyle={home.scroller}>
          <View style={{ gap: z(8) }}>
            {rows.map((row, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: z(8) }}>
                {row.map(renderTile)}
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  );
}

export const home = createStyles({
  root: { flex: 1, backgroundColor: page, alignItems: 'center' },
  scroll: { flex: 1, width: '100%' },
  stickyWrap: { width: '100%', alignSelf: 'stretch', paddingVertical: 6 },
  centred: { alignSelf: 'center' },
  stickyInner: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  frame: { width: '100%', maxWidth: MAX_WIDTH, gap: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingHorizontal: 20 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 40,
  },
  city: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 999,
    ...fill.control,
    ...shadows.soft,
    ...glass(8),
  },
  cityOpen: { ...fill.active, ...shadows.active },
  cityText: { fontFamily: font.bold, fontSize: 12, color: ob.text },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.98)',
    ...shadows.overlay,
    ...glass(12),
  },
  // The box around it already shows focus, so the browser's own outline is off.
  searchText: { ...({ outlineStyle: 'none' } as object), flex: 1, fontFamily: font.regular, fontSize: 14, lineHeight: 19, color: ob.text },
  heading: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 18, color: ob.text, paddingHorizontal: 20 },
  // A scroller cuts off whatever leaves its box, so it is made taller than its
  // row by the reach of the shadows and pulled back by the same amount.
  scrollerBox: { marginTop: -12, marginBottom: -16 },
  scroller: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, gap: 12 },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20 },
  headingLarge: { fontFamily: font.bold, fontSize: 19, lineHeight: 26 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontFamily: font.semiBold, fontSize: 13, color: ob.blue },
  tile: {
    height: 64,
    borderRadius: 14,
    backgroundColor: ob.white,
    borderWidth: 1,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 2,
  },
  tileOn: { backgroundColor: colors.accentSubtle, borderColor: colors.accentBorder },
  tileTextOn: { fontFamily: font.semiBold, color: colors.textAccent },
  tileText: { letterSpacing: -0.2, fontFamily: font.medium, fontSize: 11, lineHeight: 15, color: ob.text },
});
