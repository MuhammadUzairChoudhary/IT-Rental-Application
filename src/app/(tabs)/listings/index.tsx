/** The shop's own equipment (Figma "My listings"). */
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Tap as Pressable } from '../../../components/motion';
import { Icon } from '../../../features/market/Icon';
import { useUserRentals } from '../../../hooks/useRentals';
import { ROUTES } from '../../../constants/routes';
import { Screen } from '../../../components/ui/Screen';
import { useTabBarSpace } from '../../../components/ui/tabBarSpace';
import { SignedOut } from '../../../components/feedback/SignedOut';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { page } from '../../../features/market/ui';
import { font } from '../../../features/onboarding/ui';
import { MyListings } from '../../../features/profile/MyListings';
import { ink } from '../../../features/rentals/ui';
import { createStyles } from '../../../theme/scale';

export default function ListingsScreen() {
  const { isAuthenticated, user } = useAuthContext();
  const tabBarSpace = useTabBarSpace();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: rentals } = useUserRentals(userId);
  const waiting = (rentals ?? []).filter((r) => r.ownerId === userId && r.status === 'request_sent').length;

  if (!isAuthenticated) {
    return <SignedOut icon="briefcase-outline" title="My listings" message="Sign in to manage your equipment." />;
  }

  return (
    <Screen padded={false} style={{ backgroundColor: page, paddingBottom: 0 }}>
      <ScrollView contentContainerStyle={[s.content, { paddingBottom: tabBarSpace }]} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>My listings</Text>
        <Pressable feel="card" style={s.requests} onPress={() => router.push(ROUTES.OWNER.REQUESTS)} accessibilityRole="button" accessibilityLabel="Rental Requests">
          <View style={s.tile}>
            <Icon name="calendar" box={15} color={ink} />
          </View>
          <Text style={s.label}>Rental Requests</Text>
          {waiting ? <Text style={s.value}>{`${waiting} waiting`}</Text> : null}
          <Icon name="chevronRight" box={14} color="#94A3B8" />
        </Pressable>
        <MyListings userId={user?.id ?? ''} />
      </ScrollView>
    </Screen>
  );
}

const s = createStyles({
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 10, gap: 14 },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
  requests: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 11, borderRadius: 16, borderWidth: 1, borderColor: '#E5E7EB', backgroundColor: '#FFFFFF' },
  tile: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4F6F9' },
  label: { flex: 1, fontFamily: font.medium, fontSize: 14, color: ink },
  value: { fontFamily: font.regular, fontSize: 12.5, color: '#6B7280' },
});
