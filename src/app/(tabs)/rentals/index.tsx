import React, { useEffect, useMemo, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { Tap as Pressable } from '../../../components/motion';
import { router } from 'expo-router';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { Screen } from '../../../components/ui/Screen';
import { Rise, SlidingPill } from '../../../components/motion';
import { useTabBarSpace } from '../../../components/ui/tabBarSpace';
import { SignedOut } from '../../../components/feedback/SignedOut';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { RentalCard } from '../../../features/rentals/RentalCard';
import { RateSheet } from '../../../features/rentals/RateSheet';
import { useRentalActions } from '../../../features/rentals/actions';
import { RenterSheets } from '../../../features/rentals/RenterSheets';
import { rentalTab, toDate, type RentalTab } from '../../../features/rentals/view';
import { ink, muted } from '../../../features/rentals/ui';
import { page } from '../../../features/market/ui';
import { font } from '../../../features/onboarding/ui';
import { useUserRentals } from '../../../hooks/useRentals';
import { getAnalyticsService } from '../../../services/analytics';
import { createStyles, z } from '../../../theme/scale';
import { shadows } from '../../../theme/figma';
import type { Rental } from '../../../types/rental';

const TABS: { key: RentalTab; label: string }[] = [
  { key: 'active', label: 'Active' },
  { key: 'requests', label: 'Requests' },
  { key: 'past', label: 'Past' },
];

const EMPTY: Record<RentalTab, { title: string; description: string }> = {
  active: { title: 'Nothing rented right now', description: 'Confirmed rentals and their return dates show up here.' },
  requests: { title: 'No open requests', description: 'Requests waiting for a shop to answer show up here.' },
  past: { title: 'No past rentals yet', description: 'Finished, cancelled and bought items show up here.' },
};

export default function RentalsScreen() {
  const tabBarSpace = useTabBarSpace();
  const { isAuthenticated, isLoading: authLoading, user } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: rentals, isLoading, isError, refetch, isFetching } = useUserRentals(userId);
  const [tab, setTab] = useState<RentalTab>('active');
  const [rating, setRating] = useState<Rental | null>(null);
  const act = useRentalActions();

  useEffect(() => {
    getAnalyticsService().trackEvent({ name: 'rentals_viewed', params: { filter: tab } });
  }, [tab]);

  // What you are renting. What others rent from you is under your shop's requests.
  const grouped = useMemo(() => {
    const out: Record<RentalTab, Rental[]> = { active: [], requests: [], past: [] };
    for (const rental of rentals ?? []) {
      if (rental.renterId === userId) out[rentalTab(rental.status)].push(rental);
    }
    out.active.sort((a, b) => toDate(a.dueDate ?? a.endDate).getTime() - toDate(b.dueDate ?? b.endDate).getTime());
    out.requests.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    out.past.sort((a, b) => toDate(b.endDate).getTime() - toDate(a.endDate).getTime());
    return out;
  }, [rentals, userId]);

  if (!authLoading && !isAuthenticated) {
    return <SignedOut icon="calendar-outline" title="My Rentals" message="Sign in to see your rentals." />;
  }

  const shown = grouped[tab];

  return (
    <Screen padded={false} style={{ backgroundColor: page, paddingBottom: 0 }}>
      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: tabBarSpace }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} />}
      >
        <Text style={s.title}>My rentals</Text>
        <View style={s.segments}>
          <SlidingPill
            index={TABS.findIndex((t) => t.key === tab)}
            count={TABS.length}
            inset={z(4)}
            gap={z(4)}
            style={s.segmentOn}
          />
          {TABS.map(({ key, label }) => {
            const on = tab === key;
            const count = grouped[key].length;
            return (
              <Pressable feel="link"
                key={key}
                onPress={() => setTab(key)}
                style={s.segment}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
              >
                <Text style={[s.segmentText, on && s.segmentTextOn]}>
                  {label}
                  {count ? ` (${count})` : ''}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {authLoading || isLoading ? (
          <LoadingState message="Loading rentals..." />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : shown.length === 0 ? (
          <View style={{ marginTop: z(48) }}>
            <EmptyState
              icon="calendar-outline"
              {...EMPTY[tab]}
              actionLabel="Find Equipment"
              onAction={() => router.push('/discover')}
            />
          </View>
        ) : (
          <Rise key={tab} style={{ gap: z(14) }}>
            {shown.map((rental) => (
              <RentalCard key={rental.id} rental={rental} act={act} onRate={setRating} />
            ))}
          </Rise>
        )}
      </ScrollView>
      <RenterSheets {...act.sheets} />
      <RateSheet rental={rating} userId={userId} onClose={() => setRating(null)} />
    </Screen>
  );
}

const s = createStyles({
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 8, gap: 14 },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
  segments: { flexDirection: 'row', gap: 4, height: 44, padding: 4, borderRadius: 14, backgroundColor: '#ECEEF2' },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  segmentOn: { borderRadius: 10, backgroundColor: '#FFFFFF', ...shadows.soft },
  segmentText: { fontFamily: font.medium, fontSize: 13, color: muted },
  segmentTextOn: { fontFamily: font.semiBold, color: ink },
});
