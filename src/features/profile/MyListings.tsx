/** The cards of the Listings tab (Figma "My listings"). */
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Tap as Pressable } from '../../components/motion';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { Icon, type IconName } from '../market/Icon';
import { PrimaryButton, rs } from '../market/ui';
import { font } from '../onboarding/ui';
import { ink, muted } from '../rentals/ui';
import { toDate } from '../rentals/view';
import { useMyListings, useSetListingAvailability } from '../../hooks/useListings';
import { useUserRentals } from '../../hooks/useRentals';
import { useToast } from '../../providers/ToastProvider';
import { ROUTES } from '../../constants/routes';
import { COPY } from '../../constants/copy';
import { specEntries } from '../../utils/specs';
import { listingState, shortAmount, type ListingState } from '../../utils/myListings';
import { createStyles } from '../../theme/scale';
import { shadows } from '../../theme/figma';
import type { Listing } from '../../types/listing';
import type { Rental } from '../../types/rental';
import { colors } from '../../theme/colors';

export type ListingFilter = 'all' | 'available' | 'rented' | 'draft';
type Filter = ListingFilter;

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'available', label: 'Not rented' },
  { key: 'rented', label: 'Rented' },
  { key: 'draft', label: 'Saved' },
];

const STATES: Record<ListingState, { label: string; fg: string; bg: string }> = {
  available: { label: COPY.listingStates.available, fg: colors.success, bg: colors.successSubtle },
  rented: { label: COPY.listingStates.rented, fg: colors.accent, bg: colors.accentSubtle },
  draft: { label: COPY.listingStates.draft, fg: colors.textSecondary, bg: colors.surfaceSunken },
  unlisted: { label: COPY.listingStates.unlisted, fg: colors.warning, bg: colors.warningSubtle },
};

const day = (value: string) => toDate(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

function Action({ title, icon, onPress, disabled }: { title: string; icon?: IconName; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[s.action, disabled && { opacity: 0.5 }]}
      accessibilityRole="button"
      accessibilityLabel={title}
    >
      {icon ? <Icon name={icon} box={17} color={ink} /> : null}
      <Text style={s.actionText}>{title}</Text>
    </Pressable>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.fact}>
      <Text numberOfLines={1} style={s.factLabel}>{label}</Text>
      <Text numberOfLines={1} style={s.factValue}>{value}</Text>
    </View>
  );
}

function ListingCard({ listing, rentals }: { listing: Listing; rentals: Rental[] }) {
  const setAvailability = useSetListingAvailability();
  const { showToast } = useToast();
  const state = listingState(listing, rentals);
  const look = STATES[state];
  const rental = state === 'rented' ? rentals[0] : undefined;
  const gear = listing.gearItem;
  const name = gear?.name ?? 'Unnamed item';
  const photo = listing.images?.[0]?.storagePath;
  const grade = gear ? `Grade ${gear.condition.toUpperCase()}` : '';
  const units = rentals.reduce((sum, r) => sum + (r.quantity ?? 1), 0);
  // What it is, at a glance: the specs, dotted apart on a free item, after the grade on a rented one.
  const parts = specEntries(gear?.specifications).map(([, value]) => value);
  const line = rental ? [grade, ...parts.slice(0, 2)].filter(Boolean).join(' · ') : parts.slice(0, 3).join('  •  ') || grade;

  const count = rental ? `Due ${day(rental.dueDate ?? rental.endDate)}` : `${listing.stock ?? 1} in stock`;

  const toggle = () =>
    setAvailability.mutate(
      { id: listing.id, availability: state === 'unlisted' ? 'available' : 'unavailable' },
      { onError: () => showToast('Could not update the listing. Please try again.', 'error') },
    );
  const edit = () => router.push(ROUTES.OWNER.EDIT_LISTING(listing.id));

  return (
    <View style={s.card} testID={`my-listing-${listing.id}`}>
      <Pressable
        feel="link"
        style={s.between}
        onPress={rental ? edit : () => router.push(ROUTES.LISTING(listing.id))}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={rental ? `Edit ${name}` : `Open ${name}`}
      >
        <View style={[s.status, { backgroundColor: look.bg }]}>
          <View style={[s.dot, { backgroundColor: look.fg }]} />
          <Text style={[s.statusText, { color: look.fg }]}>{look.label}</Text>
        </View>
        <View style={s.more}>
          <Text style={s.count}>{count}</Text>
          <Icon name="chevronRight" box={14} color={colors.border} />
        </View>
      </Pressable>

      <View style={s.item}>
        <View style={s.thumb}>
          {photo ? <Image source={{ uri: photo }} style={StyleSheet.absoluteFill} resizeMode="cover" /> : null}
        </View>
        <View style={s.itemText}>
          <Text numberOfLines={1} style={s.name}>{name}</Text>
          <Text numberOfLines={1} style={s.specs}>{line}</Text>
        </View>
      </View>

      <View style={s.facts}>
        {rental ? (
          <>
            <Fact label={`Rented ${units} unit${units === 1 ? '' : 's'} to`} value={rental.renter?.fullName ?? 'Renter'} />
            <View style={s.rule} />
            <Fact label="Deposit held" value={rs(rental.depositHold)} />
          </>
        ) : (
          <>
            <View style={s.fact}>
              <Text numberOfLines={1} style={[s.price, { color: colors.accent }]}>{`${rs(listing.dailyPrice)}/day`}</Text>
              <Text numberOfLines={1} style={s.priceNote}>{`Deposit ${rs(listing.depositAmount)}`}</Text>
            </View>
            <View style={s.rule} />
            <View style={s.fact}>
              <Text numberOfLines={1} style={s.price}>{listing.salePrice ? `Buy ${rs(listing.salePrice)}` : 'Not for sale'}</Text>
              <Text numberOfLines={1} style={[s.priceNote, listing.salePrice ? { color: colors.success } : null]}>
                {listing.salePrice ? 'Rent credit applies' : 'Rent only'}
              </Text>
            </View>
          </>
        )}
      </View>

      <View style={s.actions}>
        {rental ? (
          <>
            <Action title="Message" icon="message" onPress={() => router.push(ROUTES.CHAT(rental.id))} />
            <PrimaryButton title="View rental" style={s.primary} onPress={() => router.push(ROUTES.RENTAL(rental.id))} />
          </>
        ) : state === 'draft' ? (
          <PrimaryButton title="Finish listing" style={s.primary} onPress={edit} />
        ) : (
          <>
            <Action title={state === 'unlisted' ? 'List again' : 'Unlist'} onPress={toggle} disabled={setAvailability.isPending} />
            <Action title="Edit" onPress={edit} />
          </>
        )}
      </View>
    </View>
  );
}

export function MyListings({
  userId,
  filter: controlledFilter,
  onFilterChange,
  hideFilters,
}: {
  userId: string;
  filter?: ListingFilter;
  onFilterChange?: (next: ListingFilter) => void;
  hideFilters?: boolean;
}) {
  const { data: listings, isLoading, isError, refetch } = useMyListings(userId);
  const { data: rentals } = useUserRentals(userId);
  const [internalFilter, setInternalFilter] = useState<Filter>('all');
  const filter = controlledFilter ?? internalFilter;
  const setFilter = onFilterChange ?? setInternalFilter;

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={() => refetch()} />;

  const out = (listing: Listing) =>
    (rentals ?? []).filter(
      (r) => r.listingId === listing.id && r.ownerId === userId && ['picked_up', 'active', 'overdue'].includes(r.status),
    );
  const all = (listings ?? []).map((listing) => ({ listing, rentals: out(listing) }));
  const inFilter = (key: Filter) =>
    key === 'all'
      ? all
      : all.filter((e) => {
          const state = listingState(e.listing, e.rentals);
          // An unlisted item is not rented either.
          return state === key || (key === 'available' && state === 'unlisted');
        });
  const shown = inFilter(filter);

  return (
    <View style={s.list}>
      {!hideFilters ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
          {FILTERS.map(({ key, label }) => {
            const on = filter === key;
            return (
              <Pressable
                feel="chip"
                key={key}
                onPress={() => setFilter(key)}
                style={[s.chip, on && s.chipOn]}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
              >
                <Text style={[s.chipText, on && s.chipTextOn]}>{`${label} (${inFilter(key).length})`}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      {shown.map((entry) => (
        <ListingCard key={entry.listing.id} listing={entry.listing} rentals={entry.rentals} />
      ))}

      {shown.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.name}>{all.length === 0 ? 'No equipment yet' : 'Nothing here'}</Text>
          <Text style={s.specs}>
            {all.length === 0 ? 'Add your first item so renters can find it.' : 'No listings match this filter.'}
          </Text>
          {all.length === 0 ? (
            <PrimaryButton title="Add item" style={s.add} onPress={() => router.push(ROUTES.OWNER.NEW_LISTING)} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const s = createStyles({
  list: { gap: 14 },
  chips: { gap: 8 },
  chip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  chipOn: { backgroundColor: colors.accentSubtle, borderColor: colors.accent },
  chipText: { fontFamily: font.medium, fontSize: 11.5, color: colors.textSecondary },
  chipTextOn: { fontFamily: font.semiBold, color: colors.accent },
  card: { gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontFamily: font.bold, fontSize: 11.5, lineHeight: 16 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  count: { fontFamily: font.medium, fontSize: 12, color: muted },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumb: { width: 52, height: 52, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.surfaceSunken },
  itemText: { flex: 1, minWidth: 0, gap: 3 },
  name: { fontFamily: font.bold, fontSize: 15.5, color: ink },
  specs: { fontFamily: font.regular, fontSize: 12.5, color: muted },
  facts: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: colors.surfaceSunken },
  fact: { flex: 1, minWidth: 0, gap: 2 },
  factLabel: { fontFamily: font.medium, fontSize: 11, color: muted },
  factValue: { fontFamily: font.bold, fontSize: 13, color: ink },
  rule: { width: 1, alignSelf: 'stretch', marginVertical: -10, backgroundColor: colors.divider },
  price: { fontFamily: font.bold, fontSize: 15, color: ink },
  priceNote: { fontFamily: font.medium, fontSize: 11.5, color: muted },
  actions: { flexDirection: 'row', gap: 10 },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 40, borderRadius: 12, borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface, ...shadows.soft },
  actionText: { fontFamily: font.bold, fontSize: 13, color: ink },
  primary: { flex: 1, height: 40, borderRadius: 12 },
  empty: { alignItems: 'center', gap: 6, paddingVertical: 40 },
  add: { alignSelf: 'stretch', marginTop: 12 },
});
