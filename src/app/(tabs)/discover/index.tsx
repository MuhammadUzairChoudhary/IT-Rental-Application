import { useAuthContext } from '../../../features/auth/AuthProvider';
import { colors } from '../../../theme/colors';
import { useProfile } from '../../../hooks/useProfile';
import { GradeChip, StockBadge, Stars, RoundButton, rs } from '../../../features/market/ui';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { thumbnailUrl } from '../../../utils/image';
import { Tap as Pressable } from '../../../components/motion';
import { router } from 'expo-router';
import { Icon } from '../../../features/market/Icon';
import { Categories, HomeLayout, SectionTitle, home, useHomeGrid } from '../../../features/home/ui';
import { ob, font } from '../../../features/onboarding/ui';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { useSearchListings } from '../../../hooks/useListings';
import { useLocationStore } from '../../../stores/useLocationStore';
import { isInCity } from '../../../constants/cities';
import { ROUTES } from '../../../constants/routes';
import { getAnalyticsService } from '../../../services/analytics';
import type { Listing } from '../../../types/listing';
import { createStyles, z } from '../../../theme/scale';
import { shadows } from '../../../theme/figma';


const Card = React.memo(function Card({
  listing,
  width,
  onPress,
}: {
  listing: Listing;
  /** Set in the grid; a sideways row uses the Figma size. */
  width?: number;
  onPress: (id: string) => void;
}) {
  const name = listing.gearItem?.name ?? 'Equipment';
  const price = `${rs(listing.dailyPrice)}/day`;
  const photo = thumbnailUrl(listing.images?.[0]?.storagePath, 400);
  return (
    <Pressable feel="card"
      onPress={() => onPress(listing.id)}
      style={[local.card, width ? { width } : null]}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${price}`}
    >
      <View style={[local.photo, width ? local.gridPhoto : null, local.noPhoto]}>
        {photo ? (
          <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} contentFit="cover" cachePolicy="memory-disk" transition={120} />
        ) : (
          <Icon name="camera" box={28} color={ob.placeholder} />
        )}
        <View style={local.badge}>
          <StockBadge plain listing={listing} />
        </View>
      </View>
      <View style={local.info}>
        <Text style={local.name} numberOfLines={1}>
          {name}
        </Text>
        <Stars single listing={listing} />
        <View style={local.priceRow}>
          <Text style={local.price} numberOfLines={1}>
            {rs(listing.dailyPrice)}
            <Text style={local.perDay}>/day</Text>
          </Text>
          {listing.gearItem ? <GradeChip grade={listing.gearItem.condition} /> : null}
        </View>
      </View>
    </Pressable>
  );
});

function CardRow({
  title,
  listings,
  onPress,
  seeAll,
}: {
  seeAll?: boolean;
  title: string;
  listings: Listing[];
  onPress: (id: string) => void;
}) {
  const { wide, inner, columnWidth } = useHomeGrid();
  if (listings.length === 0) return null;
  const columns = inner >= 1000 ? 4 : 3;
  const width = wide ? columnWidth(columns) : undefined;
  const cards = (wide ? listings.slice(0, columns * 2) : listings).map((l) => (
    <Card key={l.id} listing={l} width={width} onPress={onPress} />
  ));
  return (
    <View style={{ gap: z(10) }}>
      <SectionTitle large title={title} onSeeAll={seeAll ? () => router.push('/search') : undefined} />
      {wide ? (
        <View style={home.grid}>{cards}</View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={home.scrollerBox} contentContainerStyle={home.scroller}>
          {cards}
        </ScrollView>
      )}
    </View>
  );
}

export default function DiscoverScreen() {
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const searchInput = useMemo(() => ({ sort: 'recommended' as const }), []);
  const { data, isError, refetch } = useSearchListings(searchInput);
  const { city } = useLocationStore();
  const listings = useMemo(
    () => (data ?? []).filter((l) => isInCity(l.pickupArea, city)),
    [data, city],
  );

  const recentlyViewed = useMemo(() => {
    const byId = new Map(listings.map((l) => [l.id, l]));
    const picked = recentIds.map((id) => byId.get(id)).filter((l): l is Listing => Boolean(l));
    return picked.length > 0 ? picked : listings.slice(0, 6);
  }, [listings, recentIds]);

  const others = useMemo(() => {
    const shown = new Set(recentlyViewed.map((l) => l.id));
    const rest = listings.filter((l) => !shown.has(l.id));
    return (rest.length > 0 ? rest : listings).slice(0, 8);
  }, [listings, recentlyViewed]);

  useEffect(() => {
    getAnalyticsService().trackEvent({ name: 'discover_viewed' });
  }, []);

  const open = useCallback((listingId: string) => {
    setRecentIds((prev) => [listingId, ...prev.filter((id) => id !== listingId)].slice(0, 10));
    getAnalyticsService().trackEvent({
      name: 'listing_viewed',
      params: { listingId, categoryId: '', listingType: 'item', source: 'discover' },
    });
    router.push(ROUTES.LISTING(listingId));
  }, []);

  const { isAuthenticated, user } = useAuthContext();
  const { data: profile } = useProfile(isAuthenticated ? (user?.id ?? '') : '');
  const avatar = profile?.avatarUrl;

  const searchBar = (
    <Pressable feel="card"
      style={home.search}
      onPress={() => router.push('/browse')}
      accessibilityRole="search"
      accessibilityLabel="Search"
    >
      <Icon name="magnifyingglass" box={18} color={ob.secondary} />
      <Text style={[home.searchText, { color: ob.secondary }]}>Search laptops, projectors...</Text>
    </Pressable>
  );

  return (
    <HomeLayout
      right={
        <Pressable
          onPress={() => router.push('/account')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Profile"
          style={local.profile}
        >
          {avatar ? (
            <Image source={{ uri: avatar }} style={StyleSheet.absoluteFill} contentFit="cover" />
          ) : (
            <Icon name="person" size={26} color={colors.accent} />
          )}
        </Pressable>
      }
      stickyHeader={searchBar}
    >
      <Categories large />
      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <>
          <CardRow title="Recently Viewed" listings={recentlyViewed} onPress={open} />
          <CardRow seeAll title="Available this weekend" listings={others} onPress={open} />
        </>
      )}
    </HomeLayout>
  );
}

const local = createStyles({
  profile: { width: 36, height: 36, borderRadius: 18, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSubtle },
  card: { width: 216, gap: 9, borderRadius: 16, backgroundColor: ob.white, overflow: 'hidden', ...shadows.card },
  photo: { width: '100%', height: 104 },
  gridPhoto: { height: undefined, aspectRatio: 1.6 },
  noPhoto: { backgroundColor: ob.field, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', left: 8, top: 8 },
  info: { paddingHorizontal: 13, paddingBottom: 10, gap: 8 },
  name: { fontFamily: font.bold, fontSize: 16, lineHeight: 19, color: ob.text },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  price: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 14.5, color: ob.text },
  perDay: { fontSize: 12, color: ob.secondary },
});
