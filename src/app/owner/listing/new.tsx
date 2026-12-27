import React from 'react';
import { Stack, router } from 'expo-router';
import { Screen } from '../../../components/ui/Screen';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { AddItemFlow } from '../../../features/addItem/AddItemFlow';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { useShopProfile } from '../../../hooks/useProfile';
import { ROUTES } from '../../../constants/routes';

export default function NewListingScreen() {
  const { isAuthenticated, user } = useAuthContext();
  const isMockMode = process.env.EXPO_PUBLIC_USE_MOCK_DATA === 'true';
  const ownerId = user?.id ?? (isMockMode ? 'user-1' : '');
  const canCreate = isAuthenticated || isMockMode;
  const { data: shop, isLoading } = useShopProfile(ownerId);
  const header = <Stack.Screen options={{ headerShown: false }} />;

  if (canCreate && !isLoading && (shop || isMockMode)) {
    return (
      <>
        {header}
        <AddItemFlow
          ownerId={ownerId}
          shopName={shop?.shopName ?? 'Your shop'}
          shopPickup={shop?.address ?? shop?.area ?? ''}
          verified={Boolean(shop?.verified)}
        />
      </>
    );
  }

  return (
    <Screen>
      {header}
      {canCreate && isLoading ? (
        <LoadingState />
      ) : canCreate ? (
        <EmptyState
          icon="storefront-outline"
          title="Set up your shop first"
          description="Renters need to know who you are and where to pick up."
          actionLabel="Set up shop"
          onAction={() => router.replace(ROUTES.OWNER.SHOP)}
        />
      ) : (
        <EmptyState
          icon="briefcase-outline"
          title="Sign in to add equipment"
          description="Only signed-in shops can list items."
          actionLabel="Sign in"
          onAction={() => router.push(ROUTES.AUTH.SIGN_IN)}
        />
      )}
    </Screen>
  );
}
