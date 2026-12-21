import React from 'react';
import { View, ScrollView, Image } from 'react-native';
import { Stack, router } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { Screen } from '../../components/ui/Screen';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { BackButton } from '../../components/ui/BackButton';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { LoadingState } from '../../components/feedback/LoadingState';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useMyListings, useSetListingAvailability } from '../../hooks/useListings';
import { formatMoney } from '../../utils/money';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { radius, spacing } from '../../theme/spacing';
import { ROUTES } from '../../constants/routes';


export default function MyListingsScreen() {
  const { colors } = useTheme();
  const { isAuthenticated, user } = useAuthContext();
  const { data: listings, isLoading, isError, refetch } = useMyListings(user?.id ?? '');
  const setAvailability = useSetListingAvailability();

  let body: React.ReactNode;
  if (!isAuthenticated) {
    body = (
      <EmptyState
        icon="briefcase-outline"
        title="My listings"
        description="Sign in to manage your equipment."
        actionLabel="Sign In"
        onAction={() => router.push(ROUTES.AUTH.SIGN_IN)}
      />
    );
  } else if (isLoading) {
    body = <LoadingState />;
  } else if (isError) {
    body = <ErrorState onRetry={() => refetch()} />;
  } else if (!listings || listings.length === 0) {
    body = (
      <EmptyState
        icon="laptop-outline"
        title="No equipment yet"
        description="Add your first item so renters can find it."
        actionLabel="Add equipment"
        onAction={() => router.push(ROUTES.OWNER.NEW_LISTING)}
      />
    );
  } else {
    body = (
      <ScrollView contentContainerStyle={{ gap: spacing.md, paddingBottom: spacing.xxxxl }}>
        <View style={{ paddingTop: spacing.lg, paddingBottom: spacing.sm }}>
          <AppButton
            title="Add equipment"
            onPress={() => router.push(ROUTES.OWNER.NEW_LISTING)}
            fullWidth
          />
        </View>
        {listings.map((listing) => {
          const gear = listing.gearItem;
          const isPublished = listing.publishedStatus === 'published';
          const isAvailable = listing.availabilityStatus === 'available';
          return (
            <Card key={listing.id} testID={`my-listing-${listing.id}`}>
              <View style={{ gap: spacing.md }}>
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  {listing.images?.[0] ? (
                    <Image
                      source={{ uri: listing.images[0].storagePath }}
                      accessibilityLabel={`Photo of ${gear?.name ?? 'item'}`}
                      style={{ width: 80, height: 80, borderRadius: radius.image, backgroundColor: colors.surface }}
                    />
                  ) : null}
                  <View style={{ flex: 1, gap: spacing.xs }}>
                    <AppText variant="titleSmall" numberOfLines={2}>
                      {gear?.name ?? 'Unnamed item'}
                    </AppText>
                    <AppText variant="bodyMedium" mono>
                      {formatMoney(listing.dailyPrice)}/day
                    </AppText>
                    <StatusBadge
                      label={!isPublished ? 'Draft' : isAvailable ? 'Available' : 'Not available'}
                      variant={!isPublished ? 'neutral' : isAvailable ? 'success' : 'warning'}
                    />
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  <View style={{ flex: 1 }}>
                    <AppButton
                      title="Edit"
                      size="small"
                      variant="secondary"
                      fullWidth
                      onPress={() => router.push(ROUTES.OWNER.EDIT_LISTING(listing.id))}
                    />
                  </View>
                  {isPublished ? (
                    <View style={{ flex: 1 }}>
                      <AppButton
                        title={isAvailable ? 'Hide from renters' : 'Show to renters'}
                        size="small"
                        variant="tertiary"
                        fullWidth
                        disabled={setAvailability.isPending}
                        onPress={() =>
                          setAvailability.mutate({
                            id: listing.id,
                            availability: isAvailable ? 'unavailable' : 'available',
                          })
                        }
                      />
                    </View>
                  ) : null}
                </View>
              </View>
            </Card>
          );
        })}
      </ScrollView>
    );
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: 'My equipment',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerLeft: () => <BackButton inHeader />,
        }}
      />
      {body}
    </Screen>
  );
}
