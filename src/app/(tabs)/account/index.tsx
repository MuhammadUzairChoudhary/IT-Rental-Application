/** The Profile tab: the account and the shop's listings (Figma "Profile"). */
import React, { useEffect, useState } from 'react';
import { Image, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Tap as Pressable } from '../../../components/motion';
import { Screen } from '../../../components/ui/Screen';
import { AlpineDialog } from '../../../components/ui/AlpineDialog';
import { useTabBarSpace } from '../../../components/ui/tabBarSpace';
import { SignedOut } from '../../../components/feedback/SignedOut';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { Icon, type IconName } from '../../../features/market/Icon';
import { green, page } from '../../../features/market/ui';
import { font } from '../../../features/onboarding/ui';
import { ink, muted } from '../../../features/rentals/ui';
import { MyListings } from '../../../features/profile/MyListings';
import { Segmented } from '../../../features/profile/Segmented';
import { useProfile } from '../../../hooks/useProfile';
import { useUserRentals } from '../../../hooks/useRentals';
import { useSavedListings } from '../../../hooks/useListings';
import { useToast } from '../../../providers/ToastProvider';
import { getAnalyticsService } from '../../../services/analytics';
import { ROUTES } from '../../../constants/routes';
import { createStyles } from '../../../theme/scale';
import { shadows } from '../../../theme/figma';

type Tab = 'account' | 'listings';

const TABS: { key: Tab; label: string }[] = [
  { key: 'account', label: 'Account' },
  { key: 'listings', label: 'My listings' },
];

function Row({ icon, label, value, onPress }: { icon: IconName; label: string; value?: string; onPress: () => void }) {
  return (
    <Pressable feel="link" onPress={onPress} style={s.row} accessibilityRole="button" accessibilityLabel={label}>
      <View style={s.tile}>
        <Icon name={icon} box={15} color={ink} />
      </View>
      <Text style={s.label}>{label}</Text>
      {value ? <Text style={s.value}>{value}</Text> : null}
      <Icon name="chevronRight" box={14} color="#94A3B8" />
    </Pressable>
  );
}

/** "+923005551234" as "+92 300 555 1234". */
const phoneLabel = (phone: string) => phone.replace(/^\+?(92)(\d{3})(\d{3})(\d{4})$/, '+$1 $2 $3 $4');

export default function AccountScreen() {
  const tabBarSpace = useTabBarSpace();
  const { showToast } = useToast();
  const { isAuthenticated, isLoading: authLoading, user, signOut } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<Tab>(params.tab === 'listings' ? 'listings' : 'account');
  const [leaving, setLeaving] = useState(false);

  const { data: profile, isLoading, isError, refetch, isFetching } = useProfile(userId);
  const { data: rentals, refetch: refetchRentals } = useUserRentals(userId);
  const { data: saved, refetch: refetchSaved } = useSavedListings(userId);

  useEffect(() => {
    getAnalyticsService().trackEvent({ name: 'profile_viewed' });
  }, []);

  if (authLoading || (isAuthenticated && isLoading)) {
    return (
      <Screen style={{ paddingBottom: 0 }}>
        <LoadingState message="Loading profile..." />
      </Screen>
    );
  }

  if (!isAuthenticated) {
    return <SignedOut icon="person-outline" title="Profile" message="Sign in to manage your account, rentals, and listings." />;
  }

  if (isError) {
    return (
      <Screen style={{ paddingBottom: 0 }}>
        <ErrorState onRetry={() => refetch()} />
      </Screen>
    );
  }

  const name = profile?.fullName || user?.user_metadata?.full_name || 'User';
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word: string) => word[0]!.toUpperCase())
    .join('');
  const contact = [user?.phone ? phoneLabel(user.phone) : user?.email, profile?.location?.split(',')[0]]
    .filter(Boolean)
    .join(' · ');
  const savedCount = saved?.length ?? 0;
  const requests = (rentals ?? []).filter((r) => r.ownerId === userId && r.status === 'request_sent').length;

  const logOut = async () => {
    setLeaving(false);
    const result = await signOut();
    if (result?.error) {
      showToast('Could not sign out. Please try again.', 'error');
      return;
    }
    router.replace(ROUTES.TABS.DISCOVER);
  };

  const refresh = () => {
    refetch();
    refetchRentals();
    refetchSaved();
  };

  return (
    <Screen padded={false} style={{ backgroundColor: page, paddingBottom: 0 }}>
      <ScrollView
        contentContainerStyle={[s.content, { paddingBottom: tabBarSpace }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refresh} />}
      >
        <View style={s.header}>
          <Text style={s.title}>Profile</Text>
          {requests > 0 || tab === 'listings' ? (
            <Pressable feel="link" onPress={() => router.push(ROUTES.OWNER.REQUESTS)} hitSlop={8} accessibilityRole="button">
              <Text style={s.requests}>{requests ? `${requests} rental request${requests === 1 ? '' : 's'}` : 'Rentals of my items'}</Text>
            </Pressable>
          ) : null}
        </View>

        <Segmented options={TABS} value={tab} onChange={setTab} />

        {tab === 'listings' ? (
          <MyListings userId={userId} />
        ) : (
          <>
            <Pressable
              feel="card"
              style={s.identity}
              onPress={() => router.push(ROUTES.SETTINGS.EDIT_PROFILE)}
              accessibilityRole="button"
              accessibilityLabel="Edit your profile"
              testID="profile-identity"
            >
              <View style={s.avatar}>
                <Text style={s.initials}>{initials}</Text>
                {profile?.avatarUrl ? <Image source={{ uri: profile.avatarUrl }} style={StyleSheet.absoluteFill} /> : null}
              </View>
              <View style={s.who}>
                <View style={s.nameRow}>
                  <Text numberOfLines={1} style={s.name}>{name}</Text>
                  {profile?.verificationStatus === 'verified' ? (
                    <View style={s.verified}>
                      <View style={s.dot} />
                      <Text style={s.verifiedText}>Verified</Text>
                    </View>
                  ) : null}
                </View>
                <Text numberOfLines={1} style={s.contact}>{contact}</Text>
              </View>
              <View style={s.open}>
                <Icon name="chevronRight" box={14} color={ink} />
              </View>
            </Pressable>

            <View style={s.group}>
              <Row
                icon="calendar"
                label="Rental Requests"
                value={requests ? `${requests} waiting` : undefined}
                onPress={() => router.push(ROUTES.OWNER.REQUESTS)}
              />
            </View>

            <View style={s.group}>
              <Row
                icon="heart"
                label="Saved items"
                value={`${savedCount} item${savedCount === 1 ? '' : 's'}`}
                onPress={() => router.push(ROUTES.SETTINGS.SAVED)}
              />
              <View style={s.divider} />
              <Row icon="shield" label="Deposits & payments" value="History" onPress={() => router.push(ROUTES.SETTINGS.PAYMENTS)} />
            </View>

            <View style={s.group}>
              <Row icon="bell" label="Notifications" onPress={() => router.push(ROUTES.SETTINGS.NOTIFICATIONS)} />
              <View style={s.divider} />
              <Row icon="lock" label="Language" value="English" onPress={() => router.push(ROUTES.SETTINGS.LANGUAGE)} />
              <View style={s.divider} />
              <Row icon="alert" label="Help & policies" value="Deposits, damage" onPress={() => router.push(ROUTES.SETTINGS.HELP)} />
              <View style={s.divider} />
              <Pressable feel="link" style={s.row} onPress={() => setLeaving(true)} accessibilityRole="button" testID="sign-out-row">
                <Text style={[s.label, s.logOut]}>Log out</Text>
              </Pressable>
            </View>
          </>
        )}
      </ScrollView>

      <AlpineDialog
        visible={leaving}
        title="Log out of RentIT?"
        message="You will be signed out on this device. Your rentals, messages, and listings stay saved — sign back in anytime to continue."
        confirmLabel="Log Out"
        onConfirm={logOut}
        onCancel={() => setLeaving(false)}
        testID="sign-out-dialog"
      />
    </Screen>
  );
}

const s = createStyles({
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, gap: 14 },
  header: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: font.bold, fontSize: 24, color: ink },
  requests: { fontFamily: font.semiBold, fontSize: 13, color: '#1D4ED8' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, backgroundColor: '#FFFFFF', ...shadows.panel },
  avatar: { width: 48, height: 48, borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF' },
  initials: { fontFamily: font.bold, fontSize: 16, color: '#1D4ED8' },
  who: { flex: 1, minWidth: 0, gap: 3 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { flexShrink: 1, fontFamily: font.bold, fontSize: 16, color: ink },
  verified: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 16, backgroundColor: '#ECFDF5' },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: green },
  verifiedText: { fontFamily: font.bold, fontSize: 11, lineHeight: 16, color: green },
  contact: { fontFamily: font.regular, fontSize: 12, color: muted },
  open: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4F6F9' },
  group: { paddingHorizontal: 14, paddingVertical: 2, borderRadius: 16, backgroundColor: '#FFFFFF', ...shadows.panel },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  tile: { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F4F6F9' },
  label: { flex: 1, fontFamily: font.medium, fontSize: 14, color: ink },
  value: { fontFamily: font.regular, fontSize: 12.5, color: muted },
  logOut: { color: '#DC2626' },
  divider: { height: 1, backgroundColor: '#F1F3F6' },
});
