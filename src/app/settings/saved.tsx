import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Tap as Pressable } from '../../components/motion';
import { LoadingState } from '../../components/feedback/LoadingState';
import { Page, slate } from '../../features/account/ui';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { Icon } from '../../features/market/Icon';
import { amber, GRADE_COLORS, rs, StockBadge } from '../../features/market/ui';
import { font, ob } from '../../features/onboarding/ui';
import { useSavedListings, useSetSaved } from '../../hooks/useListings';
import { ROUTES } from '../../constants/routes';
import { createStyles, z } from '../../theme/scale';
import { shadows } from '../../theme/figma';
import { specEntries } from '../../utils/specs';
import type { GearCondition } from '../../types/gear';
import type { Listing } from '../../types/listing';

const GRADES: Record<GearCondition, string> = { a: 'Grade A (Like new)', b: 'Grade B (Good condition)', c: 'Grade C (Fair condition)' };

function SavedCard({ listing, onRemove }: { listing: Listing; onRemove: () => void }) {
  const gear = listing.gearItem;
  const photo = listing.images?.[0]?.storagePath;
  const specs = specEntries(gear?.specifications)
    .slice(0, 4)
    .map(([, value]) => value)
    .join('  •  ');
  const count = listing.owner?.ratingCount ?? 0;
  return (
    <Pressable
      feel="card"
      style={s.card}
      onPress={() => router.push(ROUTES.LISTING(listing.id))}
      accessibilityRole="button"
      accessibilityLabel={gear?.name ?? 'Listing'}
    >
      <View style={s.photo}>
        {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
        <StockBadge listing={listing} />
        <Pressable style={s.heart} onPress={onRemove} hitSlop={8} accessibilityRole="button" accessibilityLabel="Remove from saved">
          <Icon name="heartFill" box={14} color="#DC2626" />
        </Pressable>
      </View>
      <View style={s.body}>
        <Text style={s.name} numberOfLines={1}>{gear?.name ?? 'Equipment'}</Text>
        <View style={s.line}>
          {count ? (
            <View style={s.rating}>
              <Icon name="starFill" box={13} color={amber} />
              <Text style={s.average}>{(listing.owner?.ratingAverage ?? 0).toFixed(1)}</Text>
              <Text style={s.count}>({count})</Text>
            </View>
          ) : null}
          {gear ? (
            <View style={[s.grade, { backgroundColor: GRADE_COLORS[gear.condition].bg }]}>
              <Text style={[s.gradeText, { color: GRADE_COLORS[gear.condition].fg }]}>{GRADES[gear.condition]}</Text>
            </View>
          ) : null}
        </View>
        {specs ? <Text style={s.specs} numberOfLines={1}>{specs}</Text> : null}
        <View style={s.prices}>
          <View style={s.price}>
            <Text style={s.rent}>{rs(listing.dailyPrice)}/day</Text>
            <Text style={s.deposit}>Deposit {rs(listing.depositAmount)}</Text>
          </View>
          <View style={s.split} />
          <View style={s.price}>
            <Text style={s.buy}>{listing.salePrice ? `Buy ${rs(listing.salePrice)}` : 'Rent only'}</Text>
            {listing.salePrice && listing.creditPercent > 0 ? <Text style={s.credit}>Rent credit applies</Text> : null}
          </View>
        </View>
        <View style={s.shop}>
          <Icon name="location" box={14} color={ob.text} />
          <Text style={s.shopText} numberOfLines={1}>{[listing.owner?.fullName, listing.pickupArea].filter(Boolean).join(' · ')}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function SavedItemsScreen() {
  const { user, isAuthenticated } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: saved, isLoading } = useSavedListings(userId);
  const setSaved = useSetSaved(userId);
  const count = saved?.length ?? 0;

  return (
    <Page title="Saved items" aside={isLoading ? undefined : `${count} item${count === 1 ? '' : 's'}`} tight>
      {isLoading ? <LoadingState message="Loading saved items..." /> : null}
      {!isLoading && count === 0 ? <Text style={s.empty}>Tap the heart on a listing to save it here.</Text> : null}
      {saved?.map((listing) => (
        <SavedCard key={listing.id} listing={listing} onRemove={() => setSaved.mutate({ listingId: listing.id, saved: false })} />
      ))}
    </Page>
  );
}

const s = createStyles({
  empty: { fontFamily: font.regular, fontSize: 13, color: slate, textAlign: 'center', paddingVertical: 24 },
  card: { borderRadius: 18, overflow: 'hidden', backgroundColor: '#FFFFFF', ...shadows.card },
  photo: { height: 168, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', padding: 12, backgroundColor: ob.field },
  heart: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.9)', ...shadows.soft },
  body: { paddingHorizontal: 16, paddingVertical: 14, gap: 10 },
  name: { fontFamily: font.bold, fontSize: 18, color: ob.text },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  average: { fontFamily: font.semiBold, fontSize: 12, color: ob.text },
  count: { fontFamily: font.regular, fontSize: 12, color: '#63636B' },
  grade: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  gradeText: { fontFamily: font.semiBold, fontSize: 12 },
  specs: { fontFamily: font.medium, fontSize: 11, color: ob.secondary },
  prices: { flexDirection: 'row', gap: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: '#F5F5F7' },
  price: { flex: 1, gap: 2 },
  split: { width: 1, marginVertical: -10, backgroundColor: '#E5E7EB' },
  rent: { fontFamily: font.bold, fontSize: 15, color: ob.blue },
  deposit: { fontFamily: font.medium, fontSize: 11.5, color: '#6B7280' },
  buy: { fontFamily: font.bold, fontSize: 15, color: '#111827' },
  credit: { fontFamily: font.medium, fontSize: 11.5, color: '#059669' },
  shop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  shopText: { flex: 1, fontFamily: font.medium, fontSize: 12.5, color: ob.text },
});
