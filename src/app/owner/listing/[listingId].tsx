import React, { useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../../theme/ThemeContext';
import { Screen } from '../../../components/ui/Screen';
import { AppText } from '../../../components/ui/AppText';
import { BackButton } from '../../../components/ui/BackButton';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ListingForm, type PhotoChanges } from '../../../components/listing/ListingForm';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { useListing, useListingPhotos, useUpdateListing } from '../../../hooks/useListings';
import { useToast } from '../../../providers/ToastProvider';
import { listingToForm } from '../../../utils/listingForm';
import { spacing } from '../../../theme/spacing';
import { ROUTES } from '../../../constants/routes';
import type { ListingSaveInput } from '../../../types/listing';
import { z } from '../../../theme/scale';

export default function EditListingScreen() {
  const { listingId } = useLocalSearchParams<{ listingId: string }>();
  const { colors } = useTheme();
  const { user } = useAuthContext();
  const { data: listing, isLoading, isError, refetch } = useListing(listingId ?? '');
  const update = useUpdateListing();
  const photoUpload = useListingPhotos();
  const { showToast } = useToast();
  const [saveError, setSaveError] = useState<string | null>(null);

  const save = (input: ListingSaveInput, photos: PhotoChanges) => {
    if (!listing) return;
    setSaveError(null);
    update.mutate(
      { id: listing.id, input },
      {
        onSuccess: async () => {
          const { failed } = await photoUpload.mutateAsync({
            listingId: listing.id,
            add: photos.add,
            remove: photos.remove,
            startOrder: photos.startOrder,
          });
          if (failed > 0) {
            showToast(`Changes saved, but ${failed} photo(s) could not be uploaded.`, 'error');
          } else {
            showToast('Changes saved', 'success');
          }
          router.replace(ROUTES.OWNER.LISTINGS);
        },
        onError: (error) =>
          setSaveError(error instanceof Error ? error.message : 'Could not save the changes'),
      },
    );
  };

  let body: React.ReactNode;
  if (isLoading) {
    body = <LoadingState />;
  } else if (isError) {
    body = <ErrorState onRetry={() => refetch()} />;
  } else if (!listing || listing.ownerId !== user?.id) {
    body = (
      <EmptyState
        icon="alert-circle-outline"
        title="Listing not found"
        description="This listing does not exist or is not yours to edit."
      />
    );
  } else {
    body = (
      <ScrollView
        contentContainerStyle={{ gap: z(spacing.xxl), paddingBottom: z(spacing.xxxxl) }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ paddingTop: z(spacing.lg) }}>
          <AppText variant="displayMedium">Edit equipment</AppText>
        </View>
        <ListingForm
          initial={listingToForm(listing)}
          existingImages={listing.images ?? []}
          isPublished={listing.publishedStatus === 'published'}
          saving={update.isPending || photoUpload.isPending}
          saveError={saveError}
          onSubmit={save}
        />
      </ScrollView>
    );
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: '',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerLeft: () => <BackButton inHeader />,
        }}
      />
      {body}
    </Screen>
  );
}
