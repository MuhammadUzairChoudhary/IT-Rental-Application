/** Pieces shared by the search, listing and rent/buy screens (Figma "08 Final"). */
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { ActiveFill, Tap as Pressable } from '../../components/motion';
import { router } from 'expo-router';
import { Icon, type IconName } from './Icon';
import { ob, font } from '../onboarding/ui';
import { formatMoney } from '../../utils/money';
import { specEntries } from '../../utils/specs';
import type { Listing } from '../../types/listing';
import type { GearCondition } from '../../types/gear';
import { createStyles, z } from '../../theme/scale';
import { fill, glass, shadows } from '../../theme/figma';

export const green = '#059669';
export const amber = '#F59E0B';
export const page = '#F8F9FB';

export const rs = (minor: number) => formatMoney(minor);

export const GRADE_COLORS: Record<GearCondition, { fg: string; icon: string; bg: string }> = {
  a: { fg: '#1D4ED8', icon: '#1D4ED8', bg: '#EFF6FF' },
  b: { fg: '#B68601', icon: '#059669', bg: '#FEF4D7' },
  c: { fg: '#B45309', icon: '#C2410C', bg: '#FFF7ED' },
};

/** Kept under its old name for the screens that lay out their own panels. */
export const shadow = shadows.panel;

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/discover');
}

/** The design shows the shield on search results only. */
export function GradeChip({ grade, shield }: { grade: GearCondition; shield?: boolean }) {
  const c = GRADE_COLORS[grade];
  return (
    <View style={[s.chip, { backgroundColor: c.bg }]}>
      {shield ? <Icon name="shield" box={12} color={c.icon} /> : null}
      <Text style={[s.chipText, { color: c.fg }]}>Grade {grade.toUpperCase()}</Text>
    </View>
  );
}

export function StockBadge({ listing, plain }: { listing: Listing; plain?: boolean }) {
  const free = listing.availabilityStatus === 'available';
  return (
    <View style={s.stock}>
      {plain ? null : <View style={[s.dot, { backgroundColor: free ? green : ob.placeholder }]} />}
      <Text style={[s.stockText, { color: free ? green : ob.secondary }]}>{free ? `${listing.stock ?? 1} in stock` : 'Out of stock'}</Text>
    </View>
  );
}

export function Stars({ listing, long, large, single }: { listing: Listing; long?: boolean; large?: boolean; single?: boolean }) {
  const count = listing.owner?.ratingCount ?? 0;
  if (!count) return <Text style={s.small}>No reviews yet</Text>;
  const average = listing.owner?.ratingAverage ?? 0;
  return (
    <View style={s.stars}>
      {(single ? [1] : [1, 2, 3, 4, 5]).map((i) => (
        <Icon key={i} name="starFill" size={long || large ? 15 : 13} color={single || i <= Math.round(average) ? amber : '#D1D1D6'} />
      ))}
      <Text style={[s.rating, large && s.ratingLarge, long && s.ratingLong]}>{average.toFixed(1)}</Text>
      <Text style={[s.small, large && s.smallLarge, long && s.smallLong]}>
        ({count}
        {long ? ' reviews' : ''})
      </Text>
    </View>
  );
}

export function RoundButton({
  icon,
  label,
  onPress,
  small,
}: {
  /** 36 across, as in the sheets and the search header. */
  small?: boolean;
  icon: IconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[s.round, small && s.roundSmall]} hitSlop={6} accessibilityRole="button" accessibilityLabel={label}>
      <Icon name={icon} box={small ? 16 : 17} color={ob.text} />
    </Pressable>
  );
}

export function FiltersPill({ onPress, count }: { onPress: () => void; count?: number }) {
  return (
    <Pressable feel="chip" onPress={onPress} style={s.pill} accessibilityRole="button" accessibilityLabel="Filters">
      <ActiveFill on={Boolean(count)} fill={s.pillOn} />
      <Icon name="filters" box={16} color={ob.blue} />
      <Text style={[s.pillText, count ? { color: ob.blue } : null]}>Filters{count ? ` (${count})` : ''}</Text>
    </Pressable>
  );
}

export function PrimaryButton({
  title,
  onPress,
  disabled,
  style,
  icon,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: IconName;
  style?: object;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[s.primary, disabled && { opacity: 0.45 }, style]}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: Boolean(disabled) }}
    >
      <Text style={s.primaryText}>{title}</Text>
      {icon ? <Icon name={icon} box={17} color={ob.white} /> : null}
    </Pressable>
  );
}

export function ResultCard({ listing, onPress }: { listing: Listing; onPress: () => void }) {
  const gear = listing.gearItem;
  const photo = listing.images?.[0]?.storagePath;
  const specs = specEntries(gear?.specifications)
    .slice(0, 4)
    .map(([, value]) => value)
    .join(' · ');
  return (
    <Pressable feel="card"
      onPress={onPress}
      style={s.card}
      accessibilityRole="button"
      accessibilityLabel={`${gear?.name ?? 'Listing'} — ${rs(listing.dailyPrice)} per day`}
    >
      <View style={s.cardPhoto}>
        {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
        <View style={{ position: 'absolute', left: z(12), top: z(12) }}>
          <StockBadge listing={listing} />
        </View>
      </View>
      <View style={{ paddingHorizontal: z(16), paddingVertical: z(14), gap: z(12) }}>
        <View style={{ gap: z(8) }}>
        <View style={s.spread}>
          <Text style={s.name} numberOfLines={1}>
            {gear?.name ?? 'Equipment'}
          </Text>
          {gear ? <GradeChip grade={gear.condition} shield /> : null}
        </View>
        <Stars listing={listing} large />
        {specs ? (
          <Text style={s.specs} numberOfLines={1}>
            {specs}
          </Text>
        ) : null}
        </View>
        <View style={s.priceBox}>
          <View style={{ flex: 1, gap: z(2) }}>
            <Text style={s.price}>{rs(listing.dailyPrice)}/day</Text>
            <Text style={s.tiny}>Deposit {rs(listing.depositAmount)}</Text>
          </View>
          <View style={s.divider} />
          <View style={{ flex: 1, gap: z(2) }}>
            <Text style={s.buy}>{listing.salePrice ? `Buy ${rs(listing.salePrice)}` : 'Rent only'}</Text>
            {listing.salePrice && listing.creditPercent > 0 ? <Text style={[s.tiny, { fontFamily: font.regular }]}>Rent credit applies</Text> : null}
          </View>
        </View>
        <View style={s.shop}>
          <Icon name="location" box={14} size={18} color={ob.secondary} />
          <Text style={[s.tiny, { flex: 1 }]} numberOfLines={1}>
            {[listing.owner?.fullName, listing.pickupArea].filter(Boolean).join(' · ')}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const s = createStyles({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, height: 23, borderRadius: 999 },
  chipText: { fontFamily: font.semiBold, fontSize: 12 },
  stock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    minWidth: 120,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.7)',
    backgroundColor: 'rgba(236,253,245,0.86)',
    ...shadows.chip,
    ...glass(8),
  },
  stockText: { fontFamily: font.bold, fontSize: 12, lineHeight: 16 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  stars: { flexDirection: 'row', alignItems: 'center' },
  rating: { fontFamily: font.semiBold, fontSize: 11, lineHeight: 13, color: ob.text, marginLeft: 3, marginRight: 3 },
  ratingLarge: { fontSize: 12, lineHeight: 15, marginLeft: 4, marginRight: 4 },
  smallLarge: { fontSize: 12, lineHeight: 15 },
  ratingLong: { fontSize: 13, lineHeight: 16, marginLeft: 4, marginRight: 4 },
  small: { fontFamily: font.regular, fontSize: 11, lineHeight: 13, color: ob.secondary },
  smallLong: { fontSize: 13, lineHeight: 16 },
  tiny: { fontFamily: font.medium, fontSize: 12, lineHeight: 15, color: ob.secondary },
  round: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    backgroundColor: 'rgba(255,255,255,0.85)',
    ...shadows.panel,
    ...glass(8),
  },
  roundSmall: { width: 36, height: 36, borderRadius: 18, borderWidth: 0, backgroundColor: ob.white, ...shadows.soft },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    minWidth: 96,
    paddingHorizontal: 14,
    borderRadius: 999,
    ...fill.control,
    ...shadows.soft,
    ...glass(8),
  },
  pillOn: { ...fill.active, ...shadows.active },
  pillText: { fontFamily: font.semiBold, fontSize: 13, color: ob.text },
  primary: {
    flexDirection: 'row',
    gap: 8,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    ...fill.primary,
    ...shadows.primary,
    ...glass(10),
  },
  primaryText: { fontFamily: font.bold, fontSize: 15, lineHeight: 20, color: ob.white },
  card: { borderRadius: 16, backgroundColor: ob.white, overflow: 'hidden', ...shadows.card },
  cardPhoto: { width: '100%', height: 168, backgroundColor: ob.field },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  specs: { fontFamily: font.regular, fontSize: 13, color: ob.secondary },
  name: { flex: 1, fontFamily: font.bold, fontSize: 18, color: ob.text },
  priceBox: { flexDirection: 'row', gap: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.field },
  divider: { width: 1, marginVertical: -10, backgroundColor: ob.border },
  price: { fontFamily: font.bold, fontSize: 16, color: ob.blue },
  buy: { fontFamily: font.semiBold, fontSize: 14, color: ob.text },
  shop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
