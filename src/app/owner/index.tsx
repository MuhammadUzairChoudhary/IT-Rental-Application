import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useShopProfile } from '../../hooks/useProfile';
import { useUserRentals } from '../../hooks/useRentals';
import { Screen } from '../../components/ui/Screen';
import { EmptyState } from '../../components/feedback/EmptyState';
import { LoadingState } from '../../components/feedback/LoadingState';
import { spacing } from '../../theme/spacing';
import { PageHeader } from '../../components/ui/PageHeader';
import { Tap } from '../../components/motion';
import { Icon, type IconName } from '../../features/market/Icon';
import { page } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { ink, muted } from '../../features/rentals/ui';
import { shadows } from '../../theme/figma';
import { ROUTES } from '../../constants/routes';
import { createStyles, z } from '../../theme/scale';
import { colors } from '../../theme/colors';

function DashboardRow({ icon, title, text, onPress }: { icon: IconName; title: string; text: string; onPress: () => void }) {
  return (
    <Tap feel="row" onPress={onPress} style={s.row} accessibilityRole="button" accessibilityLabel={title}>
      <View style={s.icon}>
        <Icon name={icon} box={18} color={ink} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.text}>{text}</Text>
      </View>
      <Icon name="chevronRight" color={muted} />
    </Tap>
  );
}

export default function OwnerDashboardScreen() {
  const { isAuthenticated, isLoading, user } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: shop, isLoading: shopLoading } = useShopProfile(userId);
  const { data: rentals } = useUserRentals(userId);
  const pendingCount = (rentals ?? []).filter(
    (r) => r.ownerId === userId && r.status === 'request_sent',
  ).length;

  if (isLoading || (isAuthenticated && shopLoading)) {
    return (
      <Screen>
        <LoadingState />
      </Screen>
    );
  }

  if (!isAuthenticated) {
    return (
      <Screen>
        <EmptyState
          icon="briefcase-outline"
          title="Shop dashboard"
          description="Sign in to manage your equipment and rental requests."
          actionLabel="Sign in"
          onAction={() => router.push(ROUTES.AUTH.SIGN_IN)}
        />
      </Screen>
    );
  }

  if (!shop) {
    return (
      <Screen>
        <EmptyState
          icon="storefront-outline"
          title="Set up your shop"
          description="Tell renters who you are and where to pick up. It takes a minute."
          actionLabel="Set up shop"
          onAction={() => router.push(ROUTES.OWNER.SHOP)}
        />
      </Screen>
    );
  }

  return (
    <Screen style={{ backgroundColor: page }}>
      <PageHeader title={shop.shopName} />
      <View style={{ gap: z(spacing.md), paddingTop: z(spacing.md) }}>
        <DashboardRow
          icon="bell"
          title={`Rental requests${pendingCount > 0 ? ` (${pendingCount} new)` : ''}`}
          text="Accept, hand over and take back"
          onPress={() => router.push(ROUTES.OWNER.REQUESTS)}
        />
        <DashboardRow icon="laptopcomputer" title="My listings" text="Edit items or hide them from renters" onPress={() => router.push(ROUTES.OWNER.LISTINGS)} />
        <DashboardRow icon="plus" title="Add item" text="List any IT equipment" onPress={() => router.push(ROUTES.OWNER.NEW_LISTING)} />
        <DashboardRow icon="shop" title="Shop details" text="Address, phone and opening hours" onPress={() => router.push(ROUTES.OWNER.SHOP)} />
      </View>
    </Screen>
  );
}

const s = createStyles({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: colors.surface, ...shadows.panel },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceSunken },
  title: { fontFamily: font.bold, fontSize: 15, color: ink },
  text: { fontFamily: font.regular, fontSize: 13, color: muted },
});
