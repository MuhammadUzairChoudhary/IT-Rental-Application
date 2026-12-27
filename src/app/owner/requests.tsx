import React, { useMemo, useState } from 'react';
import { View, ScrollView, Text } from 'react-native';
import { Stack, router } from 'expo-router';
import { Screen } from '../../components/ui/Screen';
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
import { PageHeader } from '../../components/ui/PageHeader';
import { page } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { ActionButton, ink, muted } from '../../features/rentals/ui';
import { createStyles } from '../../theme/scale';
import { shadows } from '../../theme/figma';
import { spacing } from '../../theme/spacing';
import { ROUTES } from '../../constants/routes';
import { z } from '../../theme/scale';


export default function ShopRequestsScreen() {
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
        actionLabel="Sign in"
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
      <ScrollView contentContainerStyle={{ gap: z(14), paddingVertical: z(spacing.md) }} showsVerticalScrollIndicator={false}>
        {mine.map((rental) => (
          <View key={rental.id} testID={`request-${rental.id}`} style={s.card}>
            <View style={s.between}>
              <Text style={s.name} numberOfLines={1}>{rental.listing?.gearItem?.name ?? 'Equipment'}</Text>
              <StatusBadge label={getRentalStatusLabel(rental.status)} variant={getRentalStatusVariant(rental.status)} />
            </View>
            <View style={{ gap: z(2) }}>
              <Text style={s.line}>{rental.renter?.fullName ?? 'Renter'} · {formatDateRange(rental.startDate, rental.endDate)}</Text>
              <Text style={s.line}>Rent {formatMoney(rental.rentalCharge)} · Deposit {formatMoney(rental.depositHold)}</Text>
              {rental.intendedUse ? <Text style={s.line}>For: {rental.intendedUse}</Text> : null}
            </View>
            {getShopActions(rental.status).length ? (
              <View style={s.actions}>
                {getShopActions(rental.status).map((action) => (
                  <ActionButton
                    key={action.to}
                    label={action.label}
                    kind={action.variant === 'primary' ? 'primary' : 'neutral'}
                    onPress={() => {
                      if (busyId === rental.id) return;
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
              </View>
            ) : null}
            <View style={s.actions}>
              <ActionButton label="Details" kind="neutral" onPress={() => router.push(ROUTES.RENTAL(rental.id))} />
              <ActionButton label="Chat" kind="outline" icon="message" onPress={() => router.push(ROUTES.CHAT(rental.id))} />
            </View>
          </View>
        ))}
      </ScrollView>
    );
  }

  return (
    <Screen style={{ backgroundColor: page }}>
      <Stack.Screen options={{ headerShown: false }} />
      <PageHeader title="Rental requests" />
      {body}
    </Screen>
  );
}

const s = createStyles({
  card: { gap: 12, padding: 14, borderRadius: 18, backgroundColor: '#FFFFFF', ...shadows.panel },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontFamily: font.bold, fontSize: 16, color: ink },
  line: { fontFamily: font.regular, fontSize: 12.5, color: muted },
  actions: { flexDirection: 'row', gap: 10 },
});
