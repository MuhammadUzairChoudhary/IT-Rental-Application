import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Screen } from '../../components/ui/Screen';
import { SignedOut } from '../../components/feedback/SignedOut';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { page } from '../../features/market/ui';
import { PageHeader } from '../../components/ui/PageHeader';
import { MyListings } from '../../features/profile/MyListings';
import { createStyles } from '../../theme/scale';

/** The same list as the Profile tab's "My listings", reached after publishing. */
export default function MyListingsScreen() {
  const { isAuthenticated, user } = useAuthContext();

  if (!isAuthenticated) {
    return <SignedOut icon="briefcase-outline" title="My listings" message="Sign in to manage your equipment." />;
  }

  return (
    <Screen padded={false} style={{ backgroundColor: page }}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <PageHeader title="My listings" />
        <MyListings userId={user?.id ?? ''} />
      </ScrollView>
    </Screen>
  );
}

const s = createStyles({
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 32, gap: 14 },
});
