import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Stack, router } from 'expo-router';
import { useTheme } from '../../../theme/ThemeContext';
import { Screen } from '../../../components/ui/Screen';
import { AppText } from '../../../components/ui/AppText';
import { BackButton } from '../../../components/ui/BackButton';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ListingForm, type PhotoChanges } from '../../../components/listing/ListingForm';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { useCreateListing, useListingPhotos } from '../../../hooks/useListings';
import { useShopProfile } from '../../../hooks/useProfile';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { useToast } from '../../../providers/ToastProvider';
import { emptyListingForm } from '../../../utils/listingForm';
import { spacing } from '../../../theme/spacing';
import { ROUTES } from '../../../constants/routes';
import type { ListingSaveInput } from '../../../types/listing';

export default function NewListingScreen() {
  const { colors } = useTheme();
  const { isAuthenticated, user } = useAuthContext();
  const isMockMode = process.env.EXPO_PUBLIC_USE_MOCK_DATA === 'true';
  const effectiveUserId = user?.id ?? (isMockMode ? 'user-1' : '');
  const canCreate = isAuthenticated || isMockMode;
  const create = useCreateListing(effectiveUserId);
  const photoUpload = useListingPhotos();
  const { data: shop, isLoading: shopLoading } = useShopProfile(effectiveUserId);
  const { showToast } = useToast();
  const [saveError, setSaveError] = useState<string | null>(null);

  const save = (input: ListingSaveInput, photos: PhotoChanges) => {
    setSaveError(null);
    create.mutate(input, {
      onSuccess: async (listing) => {
        const { failed } = await photoUpload.mutateAsync({
          listingId: listing.id,
          add: photos.add,
          remove: [],
          startOrder: 0,
        });
        const base = input.listing.publishedStatus === 'published' ? 'Listing published' : 'Draft saved';
        if (failed > 0) {
          showToast(`${base}, but ${failed} photo(s) could not be uploaded. Edit the item to add them again.`, 'error');
        } else {
          showToast(base, 'success');
        }
        router.replace(ROUTES.OWNER.LISTINGS);
      },
      onError: (error) =>
        setSaveError(error instanceof Error ? error.message : 'Could not save the listing'),
    });
  };

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: 'Add equipment',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerLeft: () => <BackButton inHeader />,
        }}
      />
      {canCreate && shopLoading ? (
        <LoadingState />
      ) : canCreate && !shop && !isMockMode ? (
        <EmptyState
          icon="storefront-outline"
          title="Set up your shop first"
          description="Renters need to know who you are and where to pick up."
          actionLabel="Set up shop"
          onAction={() => router.replace(ROUTES.OWNER.SHOP)}
        />
      ) : canCreate ? (
        <ScrollView
          contentContainerStyle={{ gap: spacing.xxl, paddingBottom: spacing.xxxxl }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={{ gap: spacing.sm, paddingTop: spacing.lg }}>
            <AppText variant="displayMedium">Add equipment</AppText>
            <AppText variant="bodyMedium" color="textSecondary">
              List an item for rent, or for rent and sale. Renters pick it up at your shop.
            </AppText>
          </View>
          <ListingForm
            initial={emptyListingForm(shop?.address ?? shop?.area ?? '')}
            saving={create.isPending || photoUpload.isPending}
            saveError={saveError}
            onSubmit={save}
          />
        </ScrollView>
      ) : (
        <EmptyState
          icon="briefcase-outline"
          title="Sign in to add equipment"
          description="Only signed-in shops can list items."
          actionLabel="Sign In"
          onAction={() => router.push(ROUTES.AUTH.SIGN_IN)}
        />
      )}
    </Screen>
  );
}
