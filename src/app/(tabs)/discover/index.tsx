import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  TextInput as RNTextInput,
  Image,
  Platform,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../../theme/ThemeContext';
import { Screen } from '../../../components/ui/Screen';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { FilterSheet, type FilterState } from '../../../components/ui/FilterSheet';
import type { BottomSheetRef } from '../../../components/ui';
import { useSearchListings } from '../../../hooks/useListings';
import { useSearchStore } from '../../../stores/useSearchStore';
import { useLocationStore } from '../../../stores/useLocationStore';
import { CityPicker } from '../../../components/ui/CityPicker';
import { isInCity } from '../../../constants/cities';
import { fontFamilies } from '../../../theme/typography';
import { rf } from '../../../theme/responsiveFont';
import { ROUTES } from '../../../constants/routes';
import { getAnalyticsService } from '../../../services/analytics';
import { formatMoney } from '../../../utils/money';
import { CATEGORY_LABELS } from '../../../utils/listingForm';
import { specEntries } from '../../../utils/specs';
import type { Listing } from '../../../types/listing';
import type { GearCategory } from '../../../types/gear';

const TILE_WIDTH = 240;
const TILE_IMAGE_HEIGHT = 160;
const SIDE = 16;
const GRID_GAP = 10;

const RENT_IT_LOGO_SVG = `<svg width="293" height="75" viewBox="0 0 293 75" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M-1.19209e-05 73.5V-1.90735e-06H19.4C21.2 -1.90735e-06 23 0.199999 24.8 0.599997C26.6 0.999996 28.2667 1.7 29.8 2.7C31.4 3.63333 32.7667 4.83333 33.9 6.3C35.0333 7.76666 35.9333 9.36666 36.6 11.1C37.2667 12.7667 37.7333 14.5333 38 16.4C38.2667 18.2 38.4 20.0333 38.4 21.9C38.4 24.0333 38.2 26.2 37.8 28.4C37.4667 30.5333 36.8 32.5667 35.8 34.5C34.8 36.3667 33.4667 38.0333 31.8 39.5C30.1333 40.9667 28.2667 42.0667 26.2 42.8C27.8 45.1333 29.3 47.5 30.7 49.9C32.1 52.3 33.3333 54.8 34.4 57.4C35.5333 59.9333 36.4667 62.5667 37.2 65.3C38 67.9667 38.4 70.7 38.4 73.5H29.4C29.4 70.7667 28.9667 68.0667 28.1 65.4C27.3 62.7333 26.3 60.1667 25.1 57.7C23.9 55.2333 22.5333 52.8667 21 50.6C19.5333 48.2667 18 45.9667 16.4 43.7H8.99999V73.5H-1.19209e-05ZM19.4 35.7C20.4667 35.7 21.5 35.5667 22.5 35.3C23.5667 34.9667 24.5 34.4667 25.3 33.8C26.1 33.0667 26.7667 32.2333 27.3 31.3C27.9 30.3 28.3333 29.3 28.6 28.3C28.9333 27.2333 29.1333 26.1667 29.2 25.1C29.3333 24.0333 29.4 22.9667 29.4 21.9C29.4 20.8333 29.3333 19.7667 29.2 18.7C29.1333 17.5667 28.9333 16.5 28.6 15.5C28.3333 14.4333 27.9 13.4333 27.3 12.5C26.7667 11.5667 26.1 10.7667 25.3 10.1C24.5 9.36666 23.5667 8.83333 22.5 8.5C21.5 8.16666 20.4667 8 19.4 8H8.99999V35.7H19.4ZM68.8 74.3C67 74.3 65.2 74.1333 63.4 73.8C61.6 73.4667 59.9 72.8667 58.3 72C56.7667 71.0667 55.3667 69.9333 54.1 68.6C52.9 67.2 51.9 65.7 51.1 64.1C50.3667 62.4333 49.8667 60.7 49.6 58.9C49.3333 57.1 49.2 55.3 49.2 53.5V41.5C49.2 39.7 49.3333 37.9 49.6 36.1C49.9333 34.3 50.4667 32.6 51.2 31C51.9333 29.3333 52.9 27.8333 54.1 26.5C55.3667 25.1 56.8 23.9667 58.4 23.1C60 22.1667 61.6667 21.5333 63.4 21.2C65.2 20.8667 67.0333 20.7 68.9 20.7C70.5 20.7 72.1 20.8 73.7 21C75.3 21.2 76.8333 21.6 78.3 22.2C79.8333 22.7333 81.2333 23.5 82.5 24.5C83.8333 25.4333 84.9333 26.5667 85.8 27.9C86.7333 29.2333 87.4 30.7 87.8 32.3C88.2 33.8333 88.4 35.4 88.4 37C88.4 38.6 88.2 40.2 87.8 41.8C87.4 43.4 86.7 44.8333 85.7 46.1C84.7667 47.3667 83.6 48.4667 82.2 49.4C80.8667 50.2667 79.4333 50.9667 77.9 51.5C76.3667 51.9667 74.8 52.3 73.2 52.5C71.6667 52.7 70.0667 52.8 68.4 52.8H58.2V53.5C58.2 55.1 58.3667 56.6667 58.7 58.2C59.0333 59.7333 59.6667 61.1667 60.6 62.5C61.5333 63.7667 62.7333 64.7333 64.2 65.4C65.6667 66 67.2 66.3 68.8 66.3C70 66.3 71.2 66.2 72.4 66C73.6 65.7333 74.7 65.3 75.7 64.7C76.7667 64.0333 77.6 63.1667 78.2 62.1C78.8667 61.0333 79.2 59.8667 79.2 58.6H88.2C88.2 60.2 87.9333 61.7667 87.4 63.3C86.9333 64.7667 86.2333 66.1333 85.3 67.4C84.4333 68.6667 83.3667 69.7667 82.1 70.7C80.8333 71.6333 79.4667 72.3667 78 72.9C76.5333 73.4333 75 73.8 73.4 74C71.8667 74.2 70.3333 74.3 68.8 74.3ZM58.2 44.8H68.4C69.2667 44.8 70.1333 44.7667 71 44.7C71.8667 44.6333 72.7 44.4667 73.5 44.2C74.3 43.9333 75.0667 43.6 75.8 43.2C76.5333 42.8 77.1667 42.3 77.7 41.7C78.3 41.0333 78.7333 40.3 79 39.5C79.2667 38.7 79.4 37.8667 79.4 37C79.4 35.7333 79.1 34.5333 78.5 33.4C77.9667 32.2 77.1667 31.2667 76.1 30.6C75.0333 29.8667 73.8667 29.3667 72.6 29.1C71.4 28.8333 70.1667 28.7 68.9 28.7C67.3 28.7 65.7333 29.0333 64.2 29.7C62.7333 30.3 61.5333 31.2333 60.6 32.5C59.6667 33.7667 59.0333 35.2 58.7 36.8C58.3667 38.3333 58.2 39.9 58.2 41.5V44.8ZM100 73.5V21.5H109V30.8C109.467 29.4 110.1 28.0667 110.9 26.8C111.767 25.4667 112.8 24.3333 114 23.4C115.2 22.4667 116.533 21.8 118 21.4C119.467 20.9333 120.967 20.7 122.5 20.7C124.1 20.7 125.667 20.9667 127.2 21.5C128.8 21.9667 130.2 22.7333 131.4 23.8C132.667 24.8667 133.7 26.1 134.5 27.5C135.3 28.9 135.933 30.4 136.4 32C136.867 33.5333 137.167 35.1 137.3 36.7C137.5 38.3 137.6 39.9 137.6 41.5V73.5H128.6V41.5C128.6 40.5 128.533 39.5 128.4 38.5C128.333 37.4333 128.133 36.4333 127.8 35.5C127.467 34.5 127.033 33.5667 126.5 32.7C125.967 31.8333 125.3 31.1 124.5 30.5C123.7 29.8333 122.8 29.3667 121.8 29.1C120.8 28.8333 119.8 28.7 118.8 28.7C117.8 28.7 116.8 28.8333 115.8 29.1C114.8 29.3667 113.9 29.8333 113.1 30.5C112.3 31.1 111.633 31.8333 111.1 32.7C110.567 33.5667 110.133 34.5 109.8 35.5C109.467 36.4333 109.233 37.4333 109.1 38.5C109.033 39.5 109 40.5 109 41.5V73.5H100ZM175.1 74.3C173.567 74.3 172.033 74.1 170.5 73.7C169.033 73.3 167.667 72.6667 166.4 71.8C165.133 70.8667 164.067 69.7667 163.2 68.5C162.333 67.1667 161.633 65.8 161.1 64.4C160.633 62.9333 160.3 61.4333 160.1 59.9C159.9 58.3 159.8 56.7333 159.8 55.2V29.5H150.8V21.5H159.8V-1.90735e-06H168.8V21.5H185.8V29.5H168.8V55.2C168.8 56 168.833 56.8 168.9 57.6C168.967 58.4 169.067 59.2 169.2 60C169.4 60.7333 169.633 61.4667 169.9 62.2C170.167 62.9333 170.533 63.6333 171 64.3C171.533 64.9 172.133 65.4 172.8 65.8C173.533 66.1333 174.3 66.3 175.1 66.3C175.9 66.3 176.633 66.1333 177.3 65.8C178.033 65.4667 178.633 65 179.1 64.4C179.567 63.8 179.933 63.1667 180.2 62.5C180.533 61.7667 180.767 61.0333 180.9 60.3C181.1 59.5 181.233 58.7333 181.3 58C181.433 57.2 181.5 56.4333 181.5 55.7V55.1H190.5V56.1C190.5 57.5667 190.367 59.0667 190.1 60.6C189.833 62.0667 189.433 63.5 188.9 64.9C188.367 66.3 187.633 67.6 186.7 68.8C185.833 70 184.8 71.0333 183.6 71.9C182.4 72.7667 181.067 73.3667 179.6 73.7C178.133 74.1 176.633 74.3 175.1 74.3Z" fill="#212121"/>
<path d="M226.699 73.5V65.5H230.999V8H226.699V-1.90735e-06H244.299V8H239.999V65.5H244.299V73.5H226.699ZM268.499 73.5V8H253.599V-1.90735e-06H292.399V8H277.499V73.5H268.499Z" fill="#F7CC0F"/>
</svg>`;

// 16 concrete product categories -> 8 columns x 2 rows, horizontally scrollable.
interface CategoryGridItem {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  category: GearCategory;
}

const CATEGORY_ITEMS: CategoryGridItem[] = [
  { id: 'laptops', label: 'Laptops', icon: 'laptop-outline', category: 'laptops' },
  { id: 'monitors', label: 'Monitors', icon: 'desktop-outline', category: 'monitors' },
  { id: 'projectors', label: 'Projectors', icon: 'videocam-outline', category: 'projectors' },
  { id: 'desktops', label: 'Desktops', icon: 'tv-outline', category: 'desktops' },
  { id: 'printers', label: 'Printers', icon: 'print-outline', category: 'printers' },
  { id: 'cameras', label: 'Cameras', icon: 'camera-outline', category: 'cameras' },
  { id: 'mics', label: 'Microphones', icon: 'mic-outline', category: 'microphones' },
  { id: 'routers', label: 'Routers', icon: 'wifi-outline', category: 'routers' },
  { id: 'tablets', label: 'Tablets', icon: 'tablet-portrait-outline', category: 'tablets' },
  { id: 'macbooks', label: 'MacBooks', icon: 'logo-apple', category: 'macbooks' },
  { id: 'keyboards', label: 'Keyboards', icon: 'keypad-outline', category: 'keyboards' },
  { id: 'headphones', label: 'Headphones', icon: 'headset-outline', category: 'headphones' },
  { id: 'scanners', label: 'Scanners', icon: 'scan-outline', category: 'scanners' },
  { id: 'webcams', label: 'Webcams', icon: 'eye-outline', category: 'webcams' },
  { id: 'ups', label: 'UPS Power', icon: 'battery-charging-outline', category: 'ups_power' },
  { id: 'vr', label: 'VR Headsets', icon: 'glasses-outline', category: 'vr_headsets' },
];

const CATEGORY_COLUMNS: CategoryGridItem[][] = [];
for (let i = 0; i < CATEGORY_ITEMS.length; i += 2) {
  CATEGORY_COLUMNS.push(CATEGORY_ITEMS.slice(i, i + 2));
}

/** One studio hardware card, used in horizontal rows. */
function ListingTile({ listing, onPress }: { listing: Listing; onPress: (id: string) => void }) {
  const { colors } = useTheme();
  const item = listing.gearItem;
  const rating = listing.owner?.ratingAverage ?? 0;
  const reviews = listing.owner?.ratingCount ?? 0;
  const photo = listing.images?.[0]?.storagePath;
  const specs = useMemo(() => specEntries(item?.specifications).slice(0, 3), [item?.specifications]);
  return (
    <TouchableOpacity
      onPress={() => onPress(listing.id)}
      activeOpacity={0.85}
      style={{ width: TILE_WIDTH, gap: 10 }}
      accessibilityRole="button"
      accessibilityLabel={`${item?.name ?? 'Listing'}, ${formatMoney(listing.dailyPrice)} per day`}
    >
      <View
        style={{
          width: TILE_WIDTH,
          height: TILE_IMAGE_HEIGHT,
          borderRadius: 16,
          overflow: 'hidden',
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {photo ? (
          <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <Ionicons name="image-outline" size={36} color={colors.textTertiary} />
        )}
        <View
          style={{
            position: 'absolute',
            left: 10,
            bottom: 10,
            backgroundColor: colors.carbon950,
            borderRadius: 999,
            paddingHorizontal: 11,
            paddingVertical: 5,
          }}
        >
          <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(12), color: colors.white }}>
            {formatMoney(listing.dailyPrice)} <Text style={{ fontFamily: fontFamilies.inter.regular, opacity: 0.85 }}>/day</Text>
          </Text>
        </View>
      </View>
      <View style={{ gap: 5 }}>
        <Text numberOfLines={1} style={{ fontFamily: fontFamilies.inter.semiBold, fontSize: rf(14), lineHeight: rf(19), color: colors.textPrimary }}>
          {item?.name ?? 'Equipment'}
        </Text>
        {specs.length > 0 ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
            {specs.map(([label, val]) => (
              <View
                key={label}
                style={{
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 5,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                }}
              >
                <Text numberOfLines={1} style={{ fontFamily: fontFamilies.inter.medium, fontSize: rf(10), color: colors.textSecondary }}>
                  {val}
                </Text>
              </View>
            ))}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <Ionicons name="star" size={12} color={colors.accent} />
            <Text style={{ fontFamily: fontFamilies.inter.semiBold, fontSize: rf(11), color: colors.textPrimary }}>{rating.toFixed(1)}</Text>
            {reviews > 0 ? (
              <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(11), color: colors.textSecondary }}>({reviews})</Text>
            ) : null}
          </View>
          {listing.pickupArea ? (
            <>
              <Text style={{ color: colors.textTertiary, fontSize: rf(11) }}>·</Text>
              <Text numberOfLines={1} style={{ flex: 1, fontFamily: fontFamilies.inter.regular, fontSize: rf(11), color: colors.textSecondary }}>
                {listing.pickupArea.split(' - ')[0]}
              </Text>
            </>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
}

/** A heading with a row of tiles that scrolls sideways. */
function TileRow({
  title,
  subtitle,
  listings,
  onOpen,
  onSeeAll,
}: {
  title: string;
  subtitle?: string;
  listings: Listing[];
  onOpen: (id: string) => void;
  onSeeAll: () => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 14 }}>
      <View style={{ paddingHorizontal: SIDE, flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(16), lineHeight: rf(22), letterSpacing: -0.2, color: colors.textPrimary }}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(13), color: colors.textSecondary }}>{subtitle}</Text>
          ) : null}
        </View>
        <TouchableOpacity
          onPress={onSeeAll}
          accessibilityRole="button"
          accessibilityLabel={`See all ${title}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingBottom: 3 }}
        >
          <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(13), color: colors.primary }}>See all</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.primary} />
        </TouchableOpacity>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: SIDE, gap: 14 }}
      >
        {listings.map((l) => (
          <ListingTile key={l.id} listing={l} onPress={onOpen} />
        ))}
      </ScrollView>
    </View>
  );
}

export default function DiscoverScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const { query, setQuery, setCategory } = useSearchStore();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const selectedCategory = useMemo(
    () => CATEGORY_ITEMS.find((c) => c.id === selectedItemId)?.category ?? null,
    [selectedItemId],
  );
  const [filters, setFilters] = useState<FilterState>({
    minPrice: undefined,
    maxPrice: undefined,
    maxDeposit: undefined,
    verifiedOwnersOnly: false,
    minRating: undefined,
    conditions: [],
    sort: 'recommended',
  });
  const filterSheetRef = useRef<BottomSheetRef>(null);

  const searchInput = useMemo(
    () => ({
      sort: filters.sort,
      minimumDailyPriceMinor: filters.minPrice,
      maximumDailyPriceMinor: filters.maxPrice,
      maximumDepositMinor: filters.maxDeposit,
      verifiedOwnersOnly: filters.verifiedOwnersOnly,
      minimumRating: filters.minRating,
      condition: filters.conditions.length > 0 ? filters.conditions : undefined,
    }),
    [filters],
  );

  const { data, isLoading, isError, refetch } = useSearchListings(searchInput);
  const { city, setCity } = useLocationStore();
  const [pickerOpen, setPickerOpen] = useState(false);
  const listings = useMemo(() => (data ?? []).filter((l) => isInCity(l.pickupArea, city)), [data, city]);

  // 4.25 grid boxes visible in one mobile width.
  const gridBoxWidth = useMemo(
    () => Math.max(68, Math.floor((screenWidth - SIDE - 4 * GRID_GAP) / 4.25)),
    [screenWidth],
  );

  const visible = useMemo(
    () => (selectedCategory ? listings.filter((l) => l.gearItem?.category === selectedCategory) : listings),
    [listings, selectedCategory],
  );

  const recentlyViewed = useMemo(() => {
    if (recentIds.length === 0) return listings.slice(0, 6);
    const byId = new Map(listings.map((l) => [l.id, l]));
    const picked = recentIds.map((id) => byId.get(id)).filter((l): l is Listing => Boolean(l));
    return picked.length > 0 ? picked : listings.slice(0, 6);
  }, [listings, recentIds]);

  // One row per category that has at least two items (a row of one looks empty).
  const categoryRows = useMemo(() => {
    const groups = new Map<GearCategory, Listing[]>();
    for (const l of listings) {
      const c = l.gearItem?.category;
      if (c) groups.set(c, [...(groups.get(c) ?? []), l]);
    }
    return [...groups.entries()].filter(([, rows]) => rows.length >= 2);
  }, [listings]);


  useEffect(() => {
    getAnalyticsService().trackEvent({ name: 'discover_viewed' });
  }, []);

  const handleSearch = useCallback(() => {
    const q = query.trim();
    getAnalyticsService().trackEvent({
      name: 'search_submitted',
      params: { query: q, category: selectedCategory ?? undefined },
    });
    router.push({ pathname: '/search', params: { query: q || undefined, category: selectedCategory ?? undefined } });
  }, [query, selectedCategory]);

  const handleTab = useCallback(
    (item: CategoryGridItem) => {
      const nextId = selectedItemId === item.id ? null : item.id;
      setSelectedItemId(nextId);
      setCategory((nextId ? item.category : null) as never);
    },
    [selectedItemId, setCategory],
  );

  const handleListingPress = useCallback((listingId: string) => {
    setRecentIds((prev) => [listingId, ...prev.filter((id) => id !== listingId)].slice(0, 10));
    getAnalyticsService().trackEvent({
      name: 'listing_viewed',
      params: { listingId, categoryId: '', listingType: 'item', source: 'discover' },
    });
    router.push(ROUTES.LISTING(listingId));
  }, []);

  const seeAll = useCallback((category?: GearCategory | null) => {
    router.push({ pathname: '/search', params: { category: category ?? undefined } });
  }, []);

  return (
    <Screen safeArea={false} padded={false} scrollable={false}>
      <CityPicker visible={pickerOpen} selected={city} onSelect={setCity} onClose={() => setPickerOpen(false)} />
      <FilterSheet
        ref={filterSheetRef}
        currentFilters={filters}
        onApply={setFilters}
        resultCount={visible.length}
      />

      {/* ===== Sticky Top Header: Wordmark + Cities, Search + Filters ===== */}
      <View
        style={{
          paddingTop: Math.max(insets.top, 12) + 8,
          paddingBottom: 12,
          paddingHorizontal: SIDE,
          gap: 10,
          backgroundColor: colors.background,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <SvgXml xml={RENT_IT_LOGO_SVG} width={94} height={24} accessibilityLabel="Rent IT" />
          <TouchableOpacity
            onPress={() => setPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Location: ${city ?? 'All cities'}. Tap to change`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 8,
              backgroundColor: colors.surface,
            }}
          >
            <Ionicons name="location-outline" size={14} color={colors.textPrimary} />
            <Text style={{ fontFamily: fontFamilies.inter.semiBold, fontSize: rf(12), color: colors.textPrimary }}>{city ?? 'All cities'}</Text>
            <Ionicons name="chevron-down" size={12} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View
            style={{
              flex: 1,
              flexDirection: 'row',
              alignItems: 'center',
              paddingLeft: 12,
              paddingRight: 4,
              height: 42,
              backgroundColor: colors.surface,
              borderRadius: 10,
            }}
          >
            <RNTextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearch}
              placeholder="Search laptops, monitors..."
              placeholderTextColor={colors.textTertiary}
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              style={{ flex: 1, fontFamily: fontFamilies.inter.regular, fontSize: rf(13), color: colors.textPrimary, padding: 0, margin: 0 }}
              accessibilityLabel="Search laptops, monitors, projectors"
              accessibilityRole="search"
            />
            <TouchableOpacity
              onPress={handleSearch}
              accessibilityRole="button"
              accessibilityLabel="Search"
              style={{ width: 34, height: 34, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="search" size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => filterSheetRef.current?.open()}
            accessibilityRole="button"
            accessibilityLabel="Filters"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              paddingHorizontal: 12,
              height: 42,
              borderRadius: 10,
              backgroundColor: colors.surface,
            }}
          >
            <Ionicons name="options-outline" size={16} color={colors.textPrimary} />
            <Text style={{ fontFamily: fontFamilies.inter.semiBold, fontSize: rf(12), color: colors.textPrimary }}>Filters</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40, backgroundColor: colors.background }}>
        {/* ===== 2-row horizontally scrollable category grid (4.25 visible) ===== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: SIDE, gap: GRID_GAP, paddingTop: 14, paddingBottom: 4 }}
          style={{ flexGrow: 0 }}
        >
          {CATEGORY_COLUMNS.map((col, colIdx) => (
            <View key={colIdx} style={{ gap: GRID_GAP }}>
              {col.map((tab) => {
                const active = selectedItemId === tab.id;
                return (
                  <TouchableOpacity
                    key={tab.id}
                    onPress={() => handleTab(tab)}
                    accessibilityRole="button"
                    accessibilityLabel={`${tab.label}${active ? ', selected' : ''}`}
                    style={{
                      width: gridBoxWidth,
                      height: gridBoxWidth,
                      borderRadius: 12,
                      paddingHorizontal: 4,
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 5,
                      backgroundColor: active ? colors.accent : colors.surface,
                    }}
                  >
                    <Ionicons name={tab.icon} size={20} color={colors.textPrimary} />
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: active ? fontFamilies.inter.bold : fontFamilies.inter.medium,
                        fontSize: rf(10),
                        color: colors.textPrimary,
                        textAlign: 'center',
                      }}
                    >
                      {tab.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </ScrollView>

        {/* ===== Rows ===== */}
        <View style={{ gap: 24, paddingTop: 20 }}>
          {isLoading ? (
            <View style={{ paddingHorizontal: SIDE, gap: 14 }}>
              {[1, 2].map((i) => (
                <View key={i} style={{ height: TILE_IMAGE_HEIGHT, borderRadius: 16, backgroundColor: colors.surface }} />
              ))}
            </View>
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : visible.length === 0 ? (
            <EmptyState icon="search-outline" title="Nothing here yet" description="Try another category, or check back soon." />
          ) : (
            <>
              {recentlyViewed.length > 0 && (
                <TileRow
                  title="Recently viewed"
                  listings={recentlyViewed}
                  onOpen={handleListingPress}
                  onSeeAll={() => seeAll(null)}
                />
              )}

              <TileRow
                title={selectedCategory ? CATEGORY_LABELS[selectedCategory] : city ? `Popular in ${city}` : 'Popular near you'}
                listings={visible}
                onOpen={handleListingPress}
                onSeeAll={() => seeAll(selectedCategory)}
              />

              {!selectedCategory &&
                categoryRows.map(([category, rows]) => (
                  <TileRow
                    key={category}
                    title={CATEGORY_LABELS[category]}
                    listings={rows}
                    onOpen={handleListingPress}
                    onSeeAll={() => seeAll(category)}
                  />
                ))}
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
