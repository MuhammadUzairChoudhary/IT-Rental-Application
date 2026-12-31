import { StickyBand } from '../../../components/ui/StickyBand';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { useScrollToTop } from "expo-router/react-navigation";
import { useEdges } from '../../../theme/edges';
import { Tap as Pressable } from '../../../components/motion';
import { router } from 'expo-router';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { Screen } from '../../../components/ui/Screen';
import { Rise, SlidingPill } from '../../../components/motion';
import { useTabBarSpace } from '../../../components/ui/tabBarSpace';
import { SignedOut } from '../../../components/feedback/SignedOut';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { RentalsTabSkeleton } from '../../../components/feedback/ScreenSkeletons';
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
import { COPY } from '../../../constants/copy';
import type { Rental } from '../../../types/rental';
import { colors } from '../../../theme/colors';

const TABS: { key: RentalTab; label: string }[] = [
  { key: 'active', label: 'Active' },
  { key: 'requests', label: 'Requests' },
  { key: 'past', label: 'Past' },
];

const EMPTY: Record<RentalTab, { title: string; description: string }> = {
  active: { title: COPY.rental.emptyActiveTitle, description: COPY.rental.emptyActiveDesc },
  requests: { title: COPY.rental.emptyRequestsTitle, description: COPY.rental.emptyRequestsDesc },
  past: { title: COPY.rental.emptyPastTitle, description: COPY.rental.emptyPastDesc },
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

  const renderRental = useCallback(
    ({ item }: { item: Rental }) => <RentalCard rental={item} act={act} onRate={setRating} />,
    [act],
  );

  const insets = useEdges();
  const listRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(listRef);

  if (!authLoading && !isAuthenticated) {
    return <SignedOut icon="calendar-outline" title="My Rentals" message="Sign in to see your rentals." />;
  }

  const shown = grouped[tab];

  const segmentBar = (
    <StickyBand>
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
    </StickyBand>
  );

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <ScrollView
        ref={listRef}
        stickyHeaderIndices={[1]}
        contentContainerStyle={[s.content, { paddingBottom: tabBarSpace }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={() => { void refetch(); }} />}
      >
        <View style={s.titleRow}>
          <Text style={s.title}>My rentals</Text>
        </View>

        {segmentBar}

        <View style={s.listBody}>
          {authLoading || isLoading ? (
            <RentalsTabSkeleton />
          ) : isError ? (
            <ErrorState onRetry={() => refetch()} />
          ) : shown.length === 0 ? (
            <View style={{ marginTop: z(48) }}>
              <EmptyState
                icon="calendar-outline"
                {...EMPTY[tab]}
                actionLabel={COPY.common.browseItems}
                onAction={() => router.push('/discover')}
              />
            </View>
          ) : (
            shown.map((item) => (
              <React.Fragment key={item.id}>{renderRental({ item })}</React.Fragment>
            ))
          )}
        </View>
      </ScrollView>
      <RenterSheets {...act.sheets} />
      <RateSheet rental={rating} userId={userId} onClose={() => setRating(null)} />
    </View>
  );
}

const s = createStyles({
  screen: { flex: 1, backgroundColor: page },
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20 },
  titleRow: { height: 36, marginBottom: 12, justifyContent: 'center' },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
  listBody: { gap: 14 },
  segments: { flexDirection: 'row', gap: 4, height: 44, padding: 4, borderRadius: 14, backgroundColor: colors.surfaceSunken },
  segment: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  segmentOn: { borderRadius: 10, backgroundColor: colors.surface, ...shadows.soft },
  segmentText: { fontFamily: font.medium, fontSize: 13, color: muted },
  segmentTextOn: { fontFamily: font.semiBold, color: ink },
});
