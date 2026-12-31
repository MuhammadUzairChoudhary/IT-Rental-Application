/** Everything others have asked for or rented from you. */
import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { Tap as Pressable } from '../../components/motion';
import { Screen } from '../../components/ui/Screen';
import { PageHeader } from '../../components/ui/PageHeader';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { OwnerRequestsSkeleton } from '../../components/feedback/ScreenSkeletons';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { ownerStage, STAGE_ACTIONS, STAGE_CHIPS } from '../../features/owner/stages';
import { page, rs } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { Segmented } from '../../features/profile/Segmented';
import { ActionButton, Chip, Thumb, ink, muted } from '../../features/rentals/ui';
import { dateRange, rentalTab, type RentalTab } from '../../features/rentals/view';
import { useUserRentals } from '../../hooks/useRentals';
import { useDeferredReady } from '../../hooks/useDeferredReady';
import { rentalSortRank } from '../../utils/rentalActions';
import { shortAmount } from '../../utils/myListings';
import { ROUTES } from '../../constants/routes';
import { createStyles, z } from '../../theme/scale';
import { shadows } from '../../theme/figma';
import type { Rental } from '../../types/rental';
import { colors } from '../../theme/colors';

const EMPTY: Record<RentalTab, string> = {
  requests: 'When someone asks to rent your equipment, it shows up here.',
  active: 'Accepted and ongoing rentals show up here.',
  past: 'Finished, declined and cancelled rentals show up here.',
};

function ShopCard({ rental }: { rental: Rental }) {
  const stage = ownerStage(rental);
  const open = () => router.push(ROUTES.RENTAL(rental.id));
  const name = rental.listing?.gearItem?.name ?? 'Equipment';
  return (
    <View style={s.card} testID={`request-${rental.id}`}>
      <View style={{ alignSelf: 'flex-start' }}>
        <Chip {...STAGE_CHIPS[stage]} />
      </View>
      <Pressable feel="card" style={s.item} onPress={open} accessibilityRole="button" accessibilityLabel={`Open ${name}`}>
        <Thumb uri={rental.listing?.images?.[0]?.storagePath} />
        <View style={{ flex: 1, gap: z(4) }}>
          <Text style={s.name} numberOfLines={1}>{name}</Text>
          <Text style={s.sub} numberOfLines={1}>{rental.renter?.fullName ?? 'Renter'}</Text>
        </View>
      </Pressable>
      <View style={s.facts}>
        <View style={s.fact}>
          <Text style={s.label}>Dates</Text>
          <Text style={s.value} numberOfLines={1}>{dateRange(rental)}</Text>
        </View>
        <View style={s.rule} />
        <View style={s.fact}>
          <Text style={s.label}>Rent · Deposit</Text>
          <Text style={s.value} numberOfLines={1} adjustsFontSizeToFit>{`${rs(rental.rentalCharge + rental.fees)} · ${shortAmount(rental.depositHold)}`}</Text>
        </View>
      </View>
      <View style={s.actions}>
        <ActionButton label="Message" kind="neutral" icon="message" onPress={() => router.push(ROUTES.CHAT(rental.id))} />
        <ActionButton label={STAGE_ACTIONS[stage]} kind="primary" onPress={open} />
      </View>
    </View>
  );
}

export default function ShopRentalsScreen() {
  const { isAuthenticated, user } = useAuthContext();
  const ready = useDeferredReady();
  const { data: rentals, isLoading, isError, refetch } = useUserRentals(user?.id ?? '');
  const [tab, setTab] = useState<RentalTab>('requests');

  const mine = (rentals ?? []).filter((r) => r.ownerId === user?.id);
  const inTab = (key: RentalTab) => mine.filter((r) => rentalTab(r.status) === key);
  const shown = inTab(tab).sort((a, b) => rentalSortRank(a.status) - rentalSortRank(b.status) || b.createdAt.localeCompare(a.createdAt));
  const tabs = ([['requests', 'Requests'], ['active', 'Active'], ['past', 'Past']] as const).map(([key, label]) => ({
    key,
    label: key === 'past' ? label : `${label} (${inTab(key).length})`,
  }));

  let body: React.ReactNode;
  if (!isAuthenticated) {
    body = (
      <EmptyState icon="briefcase-outline" title="Your items' rentals" description="Sign in to see requests for your equipment." actionLabel="Sign in" onAction={() => router.push(ROUTES.AUTH.SIGN_IN)} />
    );
  } else if (!ready || isLoading) {
    body = <OwnerRequestsSkeleton />;
  } else if (isError) {
    body = <ErrorState onRetry={() => refetch()} />;
  } else {
    body = (
      <ScrollView stickyHeaderIndices={[1]} showsVerticalScrollIndicator={false}>
        <PageHeader title="Rental requests" />
        <View style={{ backgroundColor: page, paddingVertical: z(6) }}>
          <Segmented options={tabs} value={tab} onChange={setTab} />
        </View>
        <View style={{ gap: z(14), paddingVertical: z(14) }}>
          {shown.map((rental) => (
            <ShopCard key={rental.id} rental={rental} />
          ))}
          {shown.length === 0 ? (
            <EmptyState icon="briefcase-outline" title="Nothing here" description={EMPTY[tab]} />
          ) : null}
        </View>
      </ScrollView>
    );
  }

  return (
    <Screen style={{ backgroundColor: page }}>
      <Stack.Screen options={{ headerShown: false }} />
      {(!isAuthenticated || !ready || isLoading || isError) ? <PageHeader title="Rental requests" /> : null}
      {body}
    </Screen>
  );
}

const s = createStyles({
  card: { gap: 12, padding: 14, borderRadius: 18, backgroundColor: colors.surface, ...shadows.panel },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontFamily: font.bold, fontSize: 16, color: ink },
  sub: { fontFamily: font.regular, fontSize: 13, color: muted },
  facts: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: colors.surfaceSunken },
  fact: { flex: 1, minWidth: 0, gap: 2 },
  label: { fontFamily: font.medium, fontSize: 11, color: muted },
  value: { fontFamily: font.bold, fontSize: 13, color: ink },
  rule: { width: 1, height: 28, backgroundColor: colors.divider },
  actions: { flexDirection: 'row', gap: 10 },
  empty: { fontFamily: font.regular, fontSize: 13, color: muted, textAlign: 'center', paddingVertical: 40 },
});
