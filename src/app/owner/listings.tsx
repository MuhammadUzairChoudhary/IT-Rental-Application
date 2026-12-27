import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '../../components/ui/Screen';
import { SignedOut } from '../../components/feedback/SignedOut';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { goBack, page, RoundButton } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { ink } from '../../features/rentals/ui';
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
        <View style={s.header}>
          <RoundButton
            icon="chevronLeft"
            label="Back"
            onPress={() => (router.canGoBack() ? goBack() : router.replace('/account'))}
          />
          <Text style={s.title}>My listings</Text>
        </View>
        <MyListings userId={user?.id ?? ''} />
      </ScrollView>
    </Screen>
  );
}

const s = createStyles({
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
});
