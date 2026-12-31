/**
 * Brightness-friendly, high-contrast counter screen for showing the 4-digit
 * pickup code alongside item name, shop name, pickup window, and directions.
 */
import React from 'react';
import { ScrollView, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { AppText } from '../../../components/ui/AppText';
import { ErrorState, SkeletonList } from '../../../components/feedback';
import { PrimaryButton, RoundButton, goBack } from '../../../features/market/ui';
import { useRentalActions } from '../../../features/rentals/actions';
import { clockOf, pickupCode, shortDate } from '../../../features/rentals/view';
import { useRental } from '../../../hooks/useRentals';
import { colors } from '../../../theme/colors';
import { useEdges } from '../../../theme/edges';
import { createStyles, z } from '../../../theme/scale';

export default function PickupCodeScreen() {
  const { rentalId } = useLocalSearchParams<{ rentalId: string }>();
  const insets = useEdges();
  const { data: rental, isLoading, isError, refetch } = useRental(rentalId ?? '');
  const act = useRentalActions();

  if (isLoading || isError || !rental) {
    return (
      <View style={[s.screen, { paddingTop: insets.top }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={s.header}>
          <RoundButton small icon="chevronLeft" label="Back" onPress={goBack} />
        </View>
        {isLoading ? (
          <SkeletonList variant="card" count={2} style={{ paddingHorizontal: z(20) }} />
        ) : (
          <ErrorState onRetry={() => refetch()} />
        )}
      </View>
    );
  }

  const code = pickupCode(rental);
  const itemName = rental.listing?.gearItem?.name ?? 'Equipment';
  const shopName = rental.owner?.fullName ?? 'Shop';
  const pickupTime = clockOf(rental.pickupWindow, 'start');
  const pickupWhen = `${shortDate(rental.startDate)}${pickupTime ? ` · ${pickupTime}` : ''}`;
  const pickupArea = rental.listing?.pickupArea ?? '';

  return (
    <View style={[s.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={s.header}>
        <RoundButton small icon="chevronLeft" label="Back" onPress={goBack} />
        <AppText variant="heading">Pickup code</AppText>
        <View style={{ width: z(36) }} />
      </View>

      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.codeCard} accessible accessibilityLabel={`Pickup code ${code.split('').join(' ')}`}>
          <AppText variant="secondary" color="textPrimary">
            Show at counter with your CNIC
          </AppText>
          <AppText variant="code" color="textPrimary" maxFontSizeMultiplier={1.3}>
            {code}
          </AppText>
        </View>

        <View style={s.infoCard}>
          <View style={s.infoRow}>
            <AppText variant="caption" color="textSecondary">
              Item
            </AppText>
            <AppText variant="bodyStrong" numberOfLines={2}>
              {itemName}
            </AppText>
          </View>
          <View style={s.divider} />
          <View style={s.infoRow}>
            <AppText variant="caption" color="textSecondary">
              Shop
            </AppText>
            <AppText variant="bodyStrong">{shopName}</AppText>
          </View>
          <View style={s.divider} />
          <View style={s.infoRow}>
            <AppText variant="caption" color="textSecondary">
              Pickup
            </AppText>
            <AppText variant="bodyStrong" mono>
              {pickupWhen}
            </AppText>
          </View>
          {pickupArea ? (
            <>
              <View style={s.divider} />
              <View style={s.infoRow}>
                <AppText variant="caption" color="textSecondary">
                  Location
                </AppText>
                <AppText variant="bodyStrong">{pickupArea}</AppText>
              </View>
            </>
          ) : null}
        </View>

        <PrimaryButton
          title="Shop directions"
          icon="location"
          onPress={() => act.directions(rental)}
        />
      </ScrollView>
    </View>
  );
}

const s = createStyles({
  screen: { flex: 1, backgroundColor: colors.surface },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  content: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
    gap: 20,
  },
  codeCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.textPrimary,
    gap: 12,
  },
  infoCard: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.surfaceSunken,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  infoRow: {
    paddingVertical: 12,
    gap: 4,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
});
