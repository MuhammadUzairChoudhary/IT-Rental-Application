import React from 'react';
import { Text } from 'react-native';
import { router } from 'expo-router';
import { LoadingState } from '../../components/feedback/LoadingState';
import { Page, slate } from '../../features/account/ui';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { ResultCard } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { useSavedListings, useSetSaved } from '../../hooks/useListings';
import { ROUTES } from '../../constants/routes';
import { createStyles } from '../../theme/scale';

export default function SavedItemsScreen() {
  const { user, isAuthenticated } = useAuthContext();
  const userId = isAuthenticated ? (user?.id ?? '') : '';
  const { data: saved, isLoading } = useSavedListings(userId);
  const setSaved = useSetSaved(userId);
  const count = saved?.length ?? 0;

  return (
    <Page title="Saved items" aside={isLoading ? undefined : `${count} item${count === 1 ? '' : 's'}`} tight>
      {isLoading ? <LoadingState message="Loading saved items..." /> : null}
      {!isLoading && count === 0 ? <Text style={s.empty}>Tap the heart on a listing to save it here.</Text> : null}
      {saved?.map((listing) => (
        <ResultCard
          key={listing.id}
          listing={listing}
          saved
          onPress={() => router.push(ROUTES.LISTING(listing.id))}
          onToggleSave={() => setSaved.mutate({ listingId: listing.id, saved: false })}
          onEdit={listing.ownerId === userId ? () => router.push(ROUTES.OWNER.EDIT_LISTING(listing.id)) : undefined}
        />
      ))}
    </Page>
  );
}

const s = createStyles({
  empty: { fontFamily: font.regular, fontSize: 13, color: slate, textAlign: 'center', paddingVertical: 24 },
});
