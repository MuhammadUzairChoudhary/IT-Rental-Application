import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  TextInput as RNTextInput,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../../../theme/ThemeContext';
import { Screen } from '../../../components/ui/Screen';
import { NotificationButton } from '../../../components/ui/NotificationButton';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { useSearchListings } from '../../../hooks/useListings';
import { useAuthContext } from '../../../features/auth/AuthProvider';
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
import type { Listing } from '../../../types/listing';
import type { GearCategory } from '../../../types/gear';

const INK = '#14302E';
const NAVY = '#0F5B57';
const MUTED = '#5B6866';
const LINE = '#E6E0D6';
const AMBER = '#F0A83A';
const TILE_WIDTH = 252;
const TILE_IMAGE_HEIGHT = 176;
const SIDE = 20;

// The tabs under the search box: icon + label, like the category strip on Turo.
const CATEGORY_TABS: { type: GearCategory | null; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { type: null, label: 'All', icon: 'apps-outline' },
  { type: 'laptops', label: 'Laptops', icon: 'laptop-outline' },
  { type: 'monitors', label: 'Monitors', icon: 'desktop-outline' },
  { type: 'projectors', label: 'Projectors', icon: 'videocam-outline' },
  { type: 'networking', label: 'Networking', icon: 'wifi-outline' },
];

const TRUST_POINTS: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }[] = [
  { icon: 'shield-checkmark-outline', title: 'Verified shops', text: 'Look for the Verified badge on shops we have checked.' },
  { icon: 'storefront-outline', title: 'Pick up at the shop', text: 'Collect and return at the shop, no couriers.' },
  { icon: 'receipt-outline', title: 'Clear prices', text: 'Rent, fees and deposit shown before you ask.' },
];

/** One big photo card, used in the sideways rows. */
function ListingTile({ listing, onPress }: { listing: Listing; onPress: (id: string) => void }) {
  const item = listing.gearItem;
  const rating = listing.owner?.ratingAverage ?? 0;
  const reviews = listing.owner?.ratingCount ?? 0;
  const photo = listing.images?.[0]?.storagePath;
  const verified = listing.owner?.verificationStatus === 'verified';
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
          backgroundColor: '#EFEAE2',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {photo ? (
          <Image source={{ uri: photo }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
        ) : (
          <Ionicons name="image-outline" size={36} color="#8C9A98" />
        )}
        <View
          style={{
            position: 'absolute',
            left: 10,
            bottom: 10,
            backgroundColor: 'rgba(11,74,71,0.92)',
            borderRadius: 999,
            paddingHorizontal: 12,
            paddingVertical: 6,
          }}
        >
          <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(13), color: '#FFFFFF' }}>
            {formatMoney(listing.dailyPrice)} <Text style={{ fontFamily: fontFamilies.inter.regular }}>/ day</Text>
          </Text>
        </View>
        {verified ? (
          <View
            style={{
              position: 'absolute',
              left: 10,
              top: 10,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              backgroundColor: '#FFFFFF',
              borderRadius: 999,
              paddingHorizontal: 10,
              paddingVertical: 5,
            }}
          >
            <Ionicons name="checkmark-circle" size={14} color="#1D9BF0" />
            <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(11), color: INK }}>Verified shop</Text>
          </View>
        ) : null}
      </View>
      <View style={{ gap: 3 }}>
        <Text numberOfLines={1} style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(16), lineHeight: rf(22), color: INK }}>
          {item?.name ?? 'Equipment'}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Ionicons name="star" size={13} color={AMBER} />
          <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(13), color: INK }}>{rating.toFixed(1)}</Text>
          {reviews > 0 ? (
            <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(13), color: MUTED }}>({reviews})</Text>
          ) : null}
        </View>
        <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(13), color: MUTED }}>
          {formatMoney(listing.dailyPrice * 3)} for 3 days
        </Text>
        {listing.pickupArea ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
            <Ionicons name="location-outline" size={13} color={NAVY} />
            <Text numberOfLines={1} style={{ flex: 1, fontFamily: fontFamilies.inter.medium, fontSize: rf(12), color: NAVY }}>
              {listing.pickupArea.split(' - ')[0]}
            </Text>
          </View>
        ) : null}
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
  return (
    <View style={{ gap: 14 }}>
      <View style={{ paddingHorizontal: SIDE, flexDirection: 'row', alignItems: 'flex-end', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(22), lineHeight: rf(28), color: INK }}>
            {title}
          </Text>
          {subtitle ? (
            <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(13), color: MUTED }}>{subtitle}</Text>
          ) : null}
        </View>
        <TouchableOpacity
          onPress={onSeeAll}
          accessibilityRole="button"
          accessibilityLabel={`See all ${title}`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 2, paddingBottom: 3 }}
        >
          <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(13), color: NAVY }}>See all</Text>
          <Ionicons name="chevron-forward" size={14} color={NAVY} />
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
  const { isAuthenticated } = useAuthContext();
  const { query, setQuery, setCategory } = useSearchStore();
  const [selectedCategory, setSelectedCategory] = useState<GearCategory | null>(null);

  const { data, isLoading, isError, refetch } = useSearchListings({});
  const { city, setCity } = useLocationStore();
  const [pickerOpen, setPickerOpen] = useState(false);
  const listings = useMemo(() => (data ?? []).filter((l) => isInCity(l.pickupArea, city)), [data, city]);

  const visible = useMemo(
    () => (selectedCategory ? listings.filter((l) => l.gearItem?.category === selectedCategory) : listings),
    [listings, selectedCategory],
  );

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
    (category: GearCategory | null) => {
      setSelectedCategory(category);
      setCategory(category as never);
    },
    [setCategory],
  );

  const handleListingPress = useCallback((listingId: string) => {
    getAnalyticsService().trackEvent({
      name: 'listing_viewed',
      params: { listingId, categoryId: '', listingType: 'item', source: 'discover' },
    });
    router.push(ROUTES.LISTING(listingId));
  }, []);

  const seeAll = useCallback((category?: GearCategory | null) => {
    router.push({ pathname: '/search', params: { category: category ?? undefined } });
  }, []);

  const handleListGear = useCallback(() => {
    router.push(isAuthenticated ? '/owner/listing/new' : ROUTES.AUTH.SIGN_IN);
  }, [isAuthenticated]);

  return (
    <Screen safeArea={false} padded={false} scrollable={false}>
      <CityPicker visible={pickerOpen} selected={city} onSelect={setCity} onClose={() => setPickerOpen(false)} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40, backgroundColor: colors.background }}>
        {/* ===== Hero: photo, headline, big search ===== */}
        <View style={{ backgroundColor: '#0B4A47', paddingTop: 52, paddingBottom: 72, overflow: 'hidden' }}>
          <View pointerEvents="none" style={{ position: 'absolute', right: -70, top: -60, width: 240, height: 240, borderRadius: 120, backgroundColor: '#1B7A74', opacity: 0.55 }} />
          <View pointerEvents="none" style={{ position: 'absolute', right: 40, bottom: 10, width: 90, height: 90, borderRadius: 45, backgroundColor: AMBER, opacity: 0.22 }} />
          <View pointerEvents="none" style={{ position: 'absolute', left: -50, bottom: -70, width: 180, height: 180, borderRadius: 90, backgroundColor: '#0F5B57', opacity: 0.8 }} />
          <View style={{ paddingHorizontal: SIDE, gap: 22 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <TouchableOpacity
                onPress={() => setPickerOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={`Location: ${city ?? 'All cities'}. Tap to change`}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}
              >
                <Ionicons name="location" size={16} color={AMBER} />
                <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(14), color: '#FFFFFF' }}>{city ?? 'All cities'}</Text>
                <Ionicons name="chevron-down" size={14} color="#FFFFFF" />
              </TouchableOpacity>
              <NotificationButton />
            </View>
            <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(27), lineHeight: rf(33), letterSpacing: -0.4, color: '#FFFFFF' }}>
              Rent the tech you need, from shops near you
            </Text>
            <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(15), lineHeight: rf(22), color: '#E6E0D6', marginTop: -8 }}>
              Laptops, projectors, monitors and more. Collect from the shop, return when you're done.
            </Text>
          </View>
        </View>

        {/* Search card overlaps the hero */}
        <View style={{ paddingHorizontal: SIDE, marginTop: -34 }}>
          <View
            style={{
              paddingLeft: 18,
              paddingRight: 8,
              paddingVertical: 8,
              backgroundColor: '#FFFFFF',
              borderRadius: 18,
              borderWidth: 1,
              borderColor: LINE,
              shadowColor: INK,
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.14,
              shadowRadius: 20,
              elevation: 6,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 52 }}>
            <RNTextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={handleSearch}
              placeholder="Search laptops, monitors, projectors"
              placeholderTextColor="#6B7686"
              returnKeyType="search"
              autoCapitalize="none"
              autoCorrect={false}
              style={{ flex: 1, fontFamily: fontFamilies.inter.medium, fontSize: rf(15), color: INK, padding: 0, margin: 0 }}
              accessibilityLabel="Search laptops, monitors, projectors"
              accessibilityRole="search"
            />
            <TouchableOpacity
              onPress={handleSearch}
              accessibilityRole="button"
              accessibilityLabel="Search"
              style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: NAVY, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="search" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            </View>
            <TouchableOpacity
              onPress={() => setPickerOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={`Near ${city ?? 'all cities'}. Tap to change`}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderTopWidth: 1, borderTopColor: LINE, marginRight: 10 }}
            >
              <Ionicons name="navigate-outline" size={16} color={NAVY} />
              <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(13), color: MUTED }}>Near</Text>
              <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(13), color: INK }}>{city ?? 'All cities'}</Text>
              <Ionicons name="chevron-down" size={14} color={MUTED} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ===== Category pills ===== */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: SIDE, gap: 10, paddingTop: 22, paddingBottom: 4 }}
          style={{ flexGrow: 0 }}
        >
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.type;
            return (
              <TouchableOpacity
                key={tab.label}
                onPress={() => handleTab(tab.type)}
                accessibilityRole="button"
                accessibilityLabel={`${tab.label}${active ? ', selected' : ''}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  paddingHorizontal: 16,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: active ? NAVY : '#FFFFFF',
                  borderWidth: 1,
                  borderColor: active ? NAVY : LINE,
                }}
              >
                <Ionicons name={tab.icon} size={18} color={active ? '#FFFFFF' : NAVY} />
                <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(14), color: active ? '#FFFFFF' : INK }}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ===== Rows ===== */}
        <View style={{ gap: 34, paddingTop: 28 }}>
          {isLoading ? (
            <View style={{ paddingHorizontal: SIDE, gap: 14 }}>
              {[1, 2].map((i) => (
                <View key={i} style={{ height: TILE_IMAGE_HEIGHT, borderRadius: 16, backgroundColor: '#EFEAE2' }} />
              ))}
            </View>
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : visible.length === 0 ? (
            <EmptyState icon="search-outline" title="Nothing here yet" description="Try another category, or check back soon." />
          ) : (
            <>
              <TileRow
                title={selectedCategory ? CATEGORY_LABELS[selectedCategory] : city ? `Popular in ${city}` : 'Popular near you'}
                subtitle="Price per day, with the total for 3 days"
                listings={visible}
                onOpen={handleListingPress}
                onSeeAll={() => seeAll(selectedCategory)}
              />

              {/* Trust strip */}
              <View style={{ marginHorizontal: SIDE, padding: 20, gap: 18, backgroundColor: '#F7F4EF', borderRadius: 18, borderWidth: 1, borderColor: LINE }}>
                <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(18), color: INK }}>Why rent on RentIT</Text>
                {TRUST_POINTS.map((p) => (
                  <View key={p.title} style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
                    <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: LINE }}>
                      <Ionicons name={p.icon} size={22} color={NAVY} />
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(15), color: INK }}>{p.title}</Text>
                      <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(14), lineHeight: rf(20), color: MUTED }}>{p.text}</Text>
                    </View>
                  </View>
                ))}
              </View>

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

              {/* Shop call to action */}
              <View style={{ marginHorizontal: SIDE, padding: 24, gap: 12, backgroundColor: NAVY, borderRadius: 18 }}>
                <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(22), lineHeight: rf(28), color: '#FFFFFF' }}>
                  Own an IT shop?
                </Text>
                <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(15), lineHeight: rf(22), color: '#E6E0D6' }}>
                  List your equipment and reach renters in your city.
                </Text>
                <TouchableOpacity
                  onPress={handleListGear}
                  accessibilityRole="button"
                  accessibilityLabel="List your equipment"
                  style={{ alignSelf: 'flex-start', marginTop: 4, paddingVertical: 13, paddingHorizontal: 22, backgroundColor: AMBER, borderRadius: 12 }}
                >
                  <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(14), color: INK }}>List your equipment</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
