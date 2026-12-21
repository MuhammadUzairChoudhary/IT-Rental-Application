import React, { useState } from 'react';
import { View, ScrollView, Image, Linking, Pressable } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../../theme/ThemeContext';
import { Screen } from '../../components/ui/Screen';
import { AppText } from '../../components/ui/AppText';
import { AppButton } from '../../components/ui/AppButton';
import { AlpineDialog } from '../../components/ui/AlpineDialog';
import { BackButton } from '../../components/ui/BackButton';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { RentalProgress } from '../../components/rental/RentalProgress';
import { ErrorState } from '../../components/feedback/ErrorState';
import { LoadingState } from '../../components/feedback/LoadingState';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useRental, useUpdateRental } from '../../hooks/useRentals';
import { useShopProfile } from '../../hooks/useProfile';
import { useToast } from '../../providers/ToastProvider';
import { getRentalStatusLabel, getRentalStatusVariant } from '../../types/rental';
import { formatDateRange } from '../../utils/format';
import { formatMoney } from '../../utils/money';
import { whatsappUrl } from '../../utils/whatsapp';
import { spacing, radius } from '../../theme/spacing';
import { ROUTES } from '../../constants/routes';

export default function RentalDetailScreen() {
  const { rentalId } = useLocalSearchParams<{ rentalId: string }>();
  const { colors } = useTheme();
  const { user } = useAuthContext();
  const { data: rental, isLoading, isError, refetch } = useRental(rentalId ?? '');
  const { data: shop } = useShopProfile(rental?.ownerId ?? '');
  const update = useUpdateRental();
  const { showToast } = useToast();
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  const header = (
    <Stack.Screen
      options={{
        headerShown: true,
        headerTitle: 'Rental',
        headerStyle: { backgroundColor: colors.background },
        headerTintColor: colors.textPrimary,
        headerLeft: () => <BackButton inHeader />,
      }}
    />
  );

  if (isLoading || isError || !rental) {
    return (
      <Screen>
        {header}
        {isLoading ? <LoadingState /> : <ErrorState onRetry={() => refetch()} />}
      </Screen>
    );
  }

  const listing = rental.listing;
  const isShop = user?.id === rental.ownerId;
  const canCancel =
    !isShop && (rental.status === 'request_sent' || rental.status === 'confirmed');
  const photo = listing?.images?.[0]?.storagePath;
  const rows: [string, number][] = [
    ['Rent', rental.rentalCharge],
    ['Service fee', rental.fees],
    ['Total rent', rental.rentalCharge + rental.fees],
    ['Refundable deposit', rental.depositHold],
  ];

  const cancel = () => {
    setConfirmingCancel(false);
    update.mutate(
      { id: rental.id, input: { status: 'cancelled' } },
      {
        onSuccess: () => showToast('Rental cancelled', 'success'),
        onError: (error) =>
          showToast(error instanceof Error ? error.message : 'Could not cancel', 'error'),
      },
    );
  };

  return (
    <Screen>
      {header}
      <ScrollView contentContainerStyle={{ gap: spacing.lg, paddingVertical: spacing.lg }}>
        <View style={{ gap: spacing.sm }}>
          <StatusBadge
            label={getRentalStatusLabel(rental.status)}
            variant={getRentalStatusVariant(rental.status)}
          />
          <RentalProgress status={rental.status} />
        </View>

        <Pressable
          onPress={() => router.push(ROUTES.LISTING(rental.listingId))}
          accessibilityRole="button"
          accessibilityLabel="View the item"
          style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}
        >
          {photo ? (
            <Image
              source={{ uri: photo }}
              style={{
                width: 72,
                height: 72,
                borderRadius: radius.image,
                backgroundColor: colors.surface,
              }}
            />
          ) : null}
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="titleMedium">{listing?.gearItem?.name ?? 'Equipment'}</AppText>
            <AppText variant="bodyMedium" color="textSecondary">
              {formatDateRange(rental.startDate, rental.endDate)}
            </AppText>
            {rental.pickupWindow ? (
              <AppText variant="bodySmall" color="textTertiary">
                Pickup: {rental.pickupWindow}
              </AppText>
            ) : null}
          </View>
        </Pressable>

        <Card>
          <View style={{ gap: spacing.sm }}>
            {rows.map(([label, amount]) => (
              <View
                key={label}
                style={{ flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md }}
              >
                <AppText variant="bodyMedium" color="textSecondary">
                  {label}
                </AppText>
                <AppText variant="bodyMedium" mono>
                  {formatMoney(amount)}
                </AppText>
              </View>
            ))}
            <AppText variant="bodySmall" color="textTertiary">
              Paid at the shop. No online payment.
            </AppText>
          </View>
        </Card>

        {isShop ? (
          <AppButton
            title="Manage in rental requests"
            variant="secondary"
            fullWidth
            onPress={() => router.push(ROUTES.OWNER.REQUESTS)}
          />
        ) : shop ? (
          <Card>
            <View style={{ gap: spacing.sm }}>
              <AppText variant="titleSmall">{shop.shopName}</AppText>
              {[shop.address ?? shop.area, shop.openingHours, shop.contactPhone]
                .filter(Boolean)
                .map((line) => (
                  <AppText key={line} variant="bodyMedium" color="textSecondary">
                    {line}
                  </AppText>
                ))}
              {shop.whatsappNumber ? (
                <AppButton
                  title="WhatsApp the shop"
                  variant="secondary"
                  onPress={() => {
                    Linking.openURL(whatsappUrl(shop.whatsappNumber ?? '')).catch(() =>
                      showToast('Could not open WhatsApp', 'error'),
                    );
                  }}
                />
              ) : null}
            </View>
          </Card>
        ) : null}

        <AppButton title="Chat" fullWidth onPress={() => router.push(ROUTES.CHAT(rental.id))} />
        {canCancel ? (
          <AppButton
            title="Cancel rental"
            variant="destructive"
            fullWidth
            disabled={update.isPending}
            onPress={() => setConfirmingCancel(true)}
          />
        ) : null}
      </ScrollView>

      <AlpineDialog
        visible={confirmingCancel}
        title="Cancel this rental?"
        message="The shop will see it as cancelled. You would need to send a new request."
        confirmLabel="Cancel rental"
        cancelLabel="Keep it"
        destructive
        onConfirm={cancel}
        onCancel={() => setConfirmingCancel(false)}
      />
    </Screen>
  );
}
