/** The shop's own equipment (Figma "My listings"). */
import React from 'react';
import { ScrollView, Text } from 'react-native';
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

  if (!isAuthenticated) {
    return <SignedOut icon="briefcase-outline" title="My listings" message="Sign in to manage your equipment." />;
  }

  return (
    <Screen padded={false} style={{ backgroundColor: page, paddingBottom: 0 }}>
      <ScrollView contentContainerStyle={[s.content, { paddingBottom: tabBarSpace }]} showsVerticalScrollIndicator={false}>
        <Text style={s.title}>My listings</Text>
        <MyListings userId={user?.id ?? ''} />
      </ScrollView>
    </Screen>
  );
}

const s = createStyles({
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 10, gap: 14 },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
});
