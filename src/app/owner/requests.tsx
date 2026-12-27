import React, { useMemo, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Stack, router } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { Screen } from '../../components/ui/Screen';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { BackButton } from '../../components/ui/BackButton';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/feedback/EmptyState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { LoadingState } from '../../components/feedback/LoadingState';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useUpdateRental, useUserRentals } from '../../hooks/useRentals';
import { useToast } from '../../providers/ToastProvider';
import { getRentalStatusLabel, getRentalStatusVariant } from '../../types/rental';
import { getShopActions, rentalSortRank } from '../../utils/rentalActions';
import { formatDateRange } from '../../utils/format';
import { formatMoney } from '../../utils/money';
import { spacing } from '../../theme/spacing';
import { ROUTES } from '../../constants/routes';
import { z } from '../../theme/scale';


export default function ShopRequestsScreen() {
  const { colors } = useTheme();
  const { isAuthenticated, user } = useAuthContext();
  const { data: rentals, isLoading, isError, refetch } = useUserRentals(user?.id ?? '');
  const update = useUpdateRental();
  const { showToast } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  const mine = useMemo(
    () =>
      (rentals ?? [])
        .filter((r) => r.ownerId === user?.id)
        .sort(
          (a, b) =>
            rentalSortRank(a.status) - rentalSortRank(b.status) ||
            b.createdAt.localeCompare(a.createdAt),
        ),
    [rentals, user?.id],
  );

  let body: React.ReactNode;
  if (!isAuthenticated) {
    body = (
      <EmptyState
        icon="briefcase-outline"
        title="Rental requests"
        description="Sign in to see requests for your equipment."
        actionLabel="Sign In"
        onAction={() => router.push(ROUTES.AUTH.SIGN_IN)}
      />
    );
  } else if (isLoading) {
    body = <LoadingState />;
  } else if (isError) {
    body = <ErrorState onRetry={() => refetch()} />;
  } else if (mine.length === 0) {
    body = (
      <EmptyState
        icon="document-text-outline"
        title="No requests yet"
        description="When someone asks to rent your equipment, it shows up here."
      />
    );
  } else {
    body = (
      <ScrollView contentContainerStyle={{ gap: z(spacing.md), paddingVertical: z(spacing.lg) }}>
        {mine.map((rental) => {
          const actions = getShopActions(rental.status);
          return (
            <Card key={rental.id} testID={`request-${rental.id}`}>
              <View style={{ gap: z(spacing.sm) }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: z(spacing.sm) }}>
                  <AppText variant="titleSmall" style={{ flex: 1 }}>
                    {rental.listing?.gearItem?.name ?? 'Equipment'}
                  </AppText>
                  <StatusBadge
                    label={getRentalStatusLabel(rental.status)}
                    variant={getRentalStatusVariant(rental.status)}
                  />
                </View>
                <AppText variant="bodySmall" color="textSecondary">
                  {rental.renter?.fullName ?? 'Renter'} - {formatDateRange(rental.startDate, rental.endDate)}
                </AppText>
                <AppText variant="bodySmall" color="textSecondary">
                  Rent {formatMoney(rental.rentalCharge)} - deposit {formatMoney(rental.depositHold)}
                </AppText>
                {rental.intendedUse ? (
                  <AppText variant="bodySmall" color="textTertiary">
                    For: {rental.intendedUse}
                  </AppText>
                ) : null}
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: z(spacing.sm), paddingTop: z(spacing.xs) }}>
                  {actions.map((action) => (
                    <AppButton
                      key={action.to}
                      title={action.label}
                      size="small"
                      variant={action.variant}
                      disabled={busyId === rental.id}
                      onPress={() => {
                        setBusyId(rental.id);
                        update.mutate(
                          {
                            id: rental.id,
                            input: {
                              status: action.to,
                              // Tells the renter the shop said no, rather than that it was cancelled.
                              ...(rental.status === 'request_sent' && action.to === 'cancelled'
                                ? { acceptedTermsSnapshot: { declinedByShop: true } }
                                : {}),
                            },
                          },
                          {
                            onSuccess: () => showToast(`${action.label}: done`, 'success'),
                            onError: (error) =>
                              showToast(
                                error instanceof Error ? error.message : 'Could not update the rental',
                                'error',
                              ),
                            onSettled: () => setBusyId(null),
                          },
                        );
                      }}
                    />
                  ))}
                  <AppButton
                    title="Details"
                    size="small"
                    variant="tertiary"
                    onPress={() => router.push(ROUTES.RENTAL(rental.id))}
                  />
                  <AppButton
                    title="Chat"
                    size="small"
                    variant="tertiary"
                    onPress={() => router.push(ROUTES.CHAT(rental.id))}
                  />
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
          headerTitle: 'Rental requests',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerLeft: () => <BackButton inHeader />,
        }}
      />
      {body}
    </Screen>
  );
}
