import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useShopProfile } from '../../hooks/useProfile';
import { useUserRentals } from '../../hooks/useRentals';
import { Screen } from '../../components/ui/Screen';
import { AppText } from '../../components/ui/AppText';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/feedback/EmptyState';
import { LoadingState } from '../../components/feedback/LoadingState';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme/ThemeContext';
import { radius, spacing } from '../../theme/spacing';
import { ROUTES } from '../../constants/routes';
import { z } from '../../theme/scale';

function DashboardRow({
  icon,
  title,
  text,
  highlight = false,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  text: string;
  highlight?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Card onPress={onPress}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(spacing.md) }}>
        <View
          style={{
            width: z(44),
            height: z(44),
            borderRadius: z(radius.card),
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: highlight ? colors.primary : colors.surface,
          }}
        >
          <Ionicons name={icon} size={z(22)} color={highlight ? colors.white : colors.textPrimary} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="titleSmall">{title}</AppText>
          <AppText variant="bodySmall" color="textSecondary">
            {text}
          </AppText>
        </View>
        <Ionicons name="chevron-forward" size={z(18)} color={colors.textTertiary} />
      </View>
    </Card>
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
          actionLabel="Sign In"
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
    <Screen>
      <View style={{ gap: z(spacing.xxl), paddingTop: z(spacing.xxxl) }}>
        <View>
          <AppText variant="displayMedium">{shop.shopName}</AppText>
          <AppText variant="bodyMedium" color="textSecondary">
            Your shop dashboard
          </AppText>
        </View>

        <View style={{ gap: z(spacing.md) }}>
          <DashboardRow
            icon="mail-unread-outline"
            title={`Rental requests${pendingCount > 0 ? ` (${pendingCount} new)` : ''}`}
            text="Accept, hand over and take back"
            highlight={pendingCount > 0}
            onPress={() => router.push(ROUTES.OWNER.REQUESTS)}
          />
          <DashboardRow
            icon="laptop-outline"
            title="My equipment"
            text="Edit items or hide them from renters"
            onPress={() => router.push(ROUTES.OWNER.LISTINGS)}
          />
          <DashboardRow
            icon="add-circle-outline"
            title="Add equipment"
            text="List a laptop, monitor or other item"
            onPress={() => router.push(ROUTES.OWNER.NEW_LISTING)}
          />
          <DashboardRow
            icon="storefront-outline"
            title="Shop details"
            text="Address, phone and opening hours"
            onPress={() => router.push(ROUTES.OWNER.SHOP)}
          />
        </View>
      </View>
    </Screen>
  );
}
