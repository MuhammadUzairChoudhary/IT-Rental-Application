/** The shop's own equipment (Figma "My listings"). */
import { StickyBand } from '../../../components/ui/StickyBand';
import React, { useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useScrollToTop } from "expo-router/react-navigation";
import { router } from 'expo-router';
import { Tap as Pressable } from '../../../components/motion';
import { Icon } from '../../../features/market/Icon';
import { useUserRentals } from '../../../hooks/useRentals';
import { useMyListings } from '../../../hooks/useListings';
import { ROUTES } from '../../../constants/routes';
import { useTabBarSpace } from '../../../components/ui/tabBarSpace';
import { SignedOut } from '../../../components/feedback/SignedOut';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { page } from '../../../features/market/ui';
import { font } from '../../../features/onboarding/ui';
import { MyListings, type ListingFilter } from '../../../features/profile/MyListings';
import { Segmented } from '../../../features/profile/Segmented';
import { ink } from '../../../features/rentals/ui';
import { listingState } from '../../../utils/myListings';
import { useEdges } from '../../../theme/edges';
import { createStyles } from '../../../theme/scale';
import { colors } from '../../../theme/colors';

export default function ListingsScreen() {
  const { isAuthenticated, user } = useAuthContext();
  const insets = useEdges();
  const tabBarSpace = useTabBarSpace();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: rentals } = useUserRentals(userId);
  const { data: listings } = useMyListings(userId);
  const [filter, setFilter] = useState<ListingFilter>('all');
  const waiting = (rentals ?? []).filter((r) => r.ownerId === userId && r.status === 'request_sent').length;

  const outIds = new Set(
    (rentals ?? [])
      .filter((r) => r.ownerId === userId && ['picked_up', 'active', 'overdue'].includes(r.status))
      .map((r) => r.listingId),
  );
  const countFor = (key: ListingFilter) =>
    key === 'all'
      ? (listings ?? []).length
      : (listings ?? []).filter((l) => {
          const st = listingState(l, outIds.has(l.id) ? (rentals ?? []).filter((r) => r.listingId === l.id) : []);
          return st === key || (key === 'available' && st === 'unlisted');
        }).length;

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);

  if (!isAuthenticated) {
    return <SignedOut icon="briefcase-outline" title="My listings" message="Sign in to manage your equipment." />;
  }

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <ScrollView
        ref={scrollRef}
        stickyHeaderIndices={[1]}
        contentContainerStyle={[s.content, { paddingBottom: tabBarSpace }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={s.titleRow}>
          <Text style={s.title}>My listings</Text>
          <Pressable feel="button" style={s.add} onPress={() => router.push(ROUTES.OWNER.NEW_LISTING)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Add new listing">
            <Icon name="plus" size={16} color={colors.surface} />
            <Text style={s.addText}>Add listing</Text>
          </Pressable>
        </View>

        <StickyBand>
          <View style={s.stickyStack}>
            <Pressable feel="card" style={s.requests} onPress={() => router.push(ROUTES.OWNER.REQUESTS)} accessibilityRole="button" accessibilityLabel="Rental Requests">
              <View style={s.tile}>
                <Icon name="bag" box={16} color={colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.label}>Rental requests</Text>
                <Text style={s.sub}>{waiting ? `${waiting} waiting for your reply` : 'View incoming requests'}</Text>
              </View>
              {waiting ? (
                <View style={s.pill}>
                  <Text style={s.pillText}>{waiting}</Text>
                </View>
              ) : null}
              <Icon name="chevronRight" box={14} color={colors.iconSecondary} />
            </Pressable>

            <Segmented
              options={[
                { key: 'all', label: `All (${countFor('all')})` },
                { key: 'available', label: `Free (${countFor('available')})` },
                { key: 'rented', label: `Rented (${countFor('rented')})` },
                { key: 'draft', label: `Saved (${countFor('draft')})` },
              ]}
              value={filter}
              onChange={setFilter}
            />
          </View>
        </StickyBand>

        <View>
          <MyListings userId={user?.id ?? ''} filter={filter} onFilterChange={setFilter} hideFilters />
        </View>
      </ScrollView>
    </View>
  );
}

const s = createStyles({
  screen: { flex: 1, backgroundColor: page },
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20 },
  titleRow: { height: 36, marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  add: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 14, borderRadius: 999, backgroundColor: colors.accent },
  addText: { fontFamily: font.semiBold, fontSize: 13, color: colors.surface },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
  stickyStack: { gap: 12 },
    requests: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, minHeight: 52, paddingVertical: 8, borderRadius: 14, borderWidth: 1, borderColor: colors.divider, backgroundColor: colors.surface },
  tile: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.accentSubtle, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.semiBold, fontSize: 14, color: ink },
  sub: { fontFamily: font.regular, fontSize: 12, color: colors.textSecondary },
  pill: { minWidth: 24, height: 24, paddingHorizontal: 8, borderRadius: 999, backgroundColor: colors.accentSubtle, alignItems: 'center', justifyContent: 'center' },
  pillText: { fontFamily: font.bold, fontSize: 12, color: colors.accent },
});
