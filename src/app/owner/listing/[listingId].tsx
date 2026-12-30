import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Screen } from '../../../components/ui/Screen';
import { PageHeader } from '../../../components/ui/PageHeader';
import { page } from '../../../features/market/ui';
import { font } from '../../../features/onboarding/ui';
import { EmptyState } from '../../../components/feedback/EmptyState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { EditItemForm, type PhotoChanges } from '../../../features/owner/EditItemForm';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { useListing, useListingPhotos, useUpdateListing } from '../../../hooks/useListings';
import { useToast } from '../../../providers/ToastProvider';
import { ROUTES } from '../../../constants/routes';
import type { ListingSaveInput } from '../../../types/listing';
import { createStyles } from '../../../theme/scale';

export default function EditListingScreen() {
  const { listingId } = useLocalSearchParams<{ listingId: string }>();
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
  } else if (!listing || !listing.gearItem || listing.ownerId !== user?.id) {
    body = (
      <EmptyState
        icon="alert-circle-outline"
        title="Listing not found"
        description="This listing does not exist or is not yours to edit."
      />
    );
  } else {
    body = (
      <EditItemForm
        key={listing.id}
        listing={listing}
        saving={update.isPending || photoUpload.isPending}
        saveError={saveError}
        onSubmit={save}
        onDiscard={() => (router.canGoBack() ? router.back() : router.replace(ROUTES.OWNER.LISTINGS))}
      />
    );
  }

  return (
    <Screen padded={false} style={{ backgroundColor: page, paddingBottom: 0 }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={s.top}>
        <PageHeader title="Edit item" />
        {listing?.gearItem ? <Text style={s.sub}>{listing.gearItem.name}</Text> : null}
      </View>
      {body}
    </Screen>
  );
}

const s = createStyles({
  top: { paddingHorizontal: 20, paddingBottom: 12, gap: 2 },
  sub: { marginTop: -10, fontFamily: font.regular, fontSize: 13, color: '#64748B' },
});
