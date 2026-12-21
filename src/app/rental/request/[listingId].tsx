import { Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { radius } from '../../../theme/spacing';
import React, { useCallback, useMemo, useState } from 'react';
import { View, ScrollView } from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useTheme } from '../../../theme/ThemeContext';
import { Screen } from '../../../components/ui/Screen';
import { AppText } from '../../../components/ui/AppText';
import { AppButton } from '../../../components/ui/AppButton';
import { TextInput } from '../../../components/ui/TextInput';
import { BackButton } from '../../../components/ui/BackButton';
import { Card } from '../../../components/ui/Card';
import { Divider } from '../../../components/ui/Divider';
import { PriceBreakdown } from '../../../components/ui/PriceBreakdown';
import { OwnerSummaryCard } from '../../../components/ui/OwnerSummaryCard';
import { LoadingState } from '../../../components/feedback/LoadingState';
import { ErrorState } from '../../../components/feedback/ErrorState';
import { useListing } from '../../../hooks/useListings';
import { useCreateRentalRequest, useUserRentals } from '../../../hooks/useRentals';
import { getActiveHostingRentals } from '../../../utils/rentalConflict';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { useRentalDraftStore } from '../../../stores/useRentalDraftStore';
import { spacing } from '../../../theme/spacing';
import { ROUTES } from '../../../constants/routes';
import { getAnalyticsService } from '../../../services/analytics';
import { calculateRentalDays, formatMoney } from '../../../utils/money';
import type { PendingAuthIntent } from '../../../types/auth-intent';

import { RentalCalendar } from '../../../components/rental/RentalCalendar';
import { calculateRentalTerms } from '../../../utils/rentalTerms';

export default function RentalRequestScreen() {
  const { listingId } = useLocalSearchParams<{ listingId: string }>();
  const { colors } = useTheme();
  const { isAuthenticated, user, setPendingAction } = useAuthContext();
  const { data: listing, isLoading, isError, refetch } = useListing(listingId ?? '');
  const createRental = useCreateRentalRequest();
  const draft = useRentalDraftStore();

  const [startDate, setStartDate] = useState(draft.startDate ?? '');
  const [endDate, setEndDate] = useState(draft.endDate ?? '');
  const [pickupWindow, setPickupWindow] = useState('');
  const [intendedUse, setIntendedUse] = useState(draft.intendedUse ?? '');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Anti-sub-letting rule: while one of the requester's own listings is being
  // rented out, requests are blocked until the gear is returned.
  const { data: myRentals } = useUserRentals(user?.id ?? '');
  const hostingBlock = useMemo(
    () => getActiveHostingRentals(myRentals ?? [], user?.id ?? ''),
    [myRentals, user?.id],
  );

  const days = useMemo(() => {
    if (!startDate || !endDate) return 0;
    try {
      return calculateRentalDays(startDate, endDate);
    } catch {
      return 0;
    }
  }, [startDate, endDate]);

  const dailyPrice = listing?.dailyPrice ?? 0;
  // The same sums the saved request uses, so the total shown is the total kept.
  const terms = listing && days > 0 ? calculateRentalTerms(listing, startDate, endDate) : null;
  const rentalCharge = terms?.rentalCharge ?? 0;
  const serviceFee = terms?.fees ?? 0;
  const totalCharge = rentalCharge + serviceFee;
  const depositAmount = listing?.depositAmount ?? 0;

  const isDateValid = days > 0;
  const canSubmit =
    isDateValid && intendedUse.trim().length > 0 && agreeToTerms && !createRental.isPending;

  const handleAuthGate = useCallback(() => {
    if (!isAuthenticated) {
      draft.setListingId(listingId ?? '');
      draft.setDates(startDate, endDate);
      draft.setIntendedUse(intendedUse);
      const intent: PendingAuthIntent = {
        type: 'request-rental',
        listingId: listingId ?? '',
        draftId: undefined,
      };
      setPendingAction(intent);
      router.push(ROUTES.AUTH.SIGN_IN);
      return false;
    }
    return true;
  }, [isAuthenticated, listingId, startDate, endDate, intendedUse, draft, setPendingAction]);

  const handleSubmit = useCallback(async () => {
    if (!handleAuthGate()) return;

    if (!listing || !user) return;

    setSubmitError(null);

    try {
      getAnalyticsService().trackEvent({
        name: 'rental_request_started',
        params: { listingId: listingId ?? '' },
      });

      const result = await createRental.mutateAsync({
        listingId: listing.id,
        startDate,
        endDate,
        intendedUse: intendedUse || undefined,
        renterId: user.id,
        pickupWindow: pickupWindow || undefined,
      });

      getAnalyticsService().trackEvent({
        name: 'rental_request_submitted',
        params: {
          listingId: listing.id,
          rentalValueMinor: result.rentalCharge,
          depositMinor: result.depositHold,
        },
      });

      draft.reset();
      router.replace(`/rental/${result.id}` as any);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to submit rental request';
      setSubmitError(message);
      getAnalyticsService().trackEvent({
        name: 'rental_request_failed',
        params: { listingId: listingId ?? '', reason: message },
      });
    }
  }, [
    listing,
    user,
    startDate,
    endDate,
    intendedUse,
    pickupWindow,
    listingId,
    createRental,
    draft,
    handleAuthGate,
  ]);

  if (isLoading) return <LoadingState message="Loading listing..." />;

  if (isError || !listing) {
    return (
      <Screen>
        <Stack.Screen
          options={{
            headerShown: true,
            headerTitle: 'Rental Request',
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.textPrimary,
            headerLeft: () => <BackButton inHeader />,
          }}
        />
        <ErrorState onRetry={() => refetch()} />
      </Screen>
    );
  }

  const gearItem = listing.gearItem;

  if (user && listing.ownerId === user.id) {
    return (
      <Screen>
        <Stack.Screen
          options={{
            headerShown: true,
            headerTitle: 'Rental Request',
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.textPrimary,
            headerLeft: () => <BackButton inHeader />,
          }}
        />
        <View style={{ paddingTop: spacing.xxxl, gap: spacing.md }}>
          <AppText variant="titleLarge" align="center">
            This is your own item
          </AppText>
          <AppButton
            title="Edit this item"
            onPress={() => router.replace(ROUTES.OWNER.EDIT_LISTING(listing.id))}
            fullWidth
          />
        </View>
      </Screen>
    );
  }

  // ── Blocked state — a listing of the requester is currently rented out ──
  if (hostingBlock.length > 0) {
    const outNames = hostingBlock
      .map((r) => r.listing?.gearItem?.name)
      .filter(Boolean)
      .join(', ');
    return (
      <Screen>
        <Stack.Screen
          options={{
            headerShown: true,
            headerTitle: 'Rental Request',
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.textPrimary,
            headerLeft: () => <BackButton inHeader />,
          }}
        />
        <View style={{ paddingTop: spacing.xxxl, gap: spacing.md }}>
          <AppText variant="titleLarge" align="center">
            You can't request rentals right now
          </AppText>
          <AppText variant="bodyMedium" color="textSecondary" align="center">
            {outNames} — one of your listings — is currently being rented out. Rental requests
            are paused until it's returned, so you can't rent out gear while holding gear
            yourself.
          </AppText>
          <View style={{ marginTop: spacing.lg }}>
            <AppButton
              title="View My Rentals"
              onPress={() => router.push(ROUTES.TABS.RENTALS)}
              fullWidth
            />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: 'Rental Request',
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.textPrimary,
          headerLeft: () => <BackButton inHeader />,
        }}
      />
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xxxxl, gap: spacing.xxl }}>
        {/* Equipment summary */}
        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center', paddingTop: spacing.lg }}>
          {listing.images?.[0] ? (
            <Image
              source={{ uri: listing.images[0].storagePath }}
              accessibilityLabel={`Photo of ${gearItem?.name ?? 'item'}`}
              style={{ width: 88, height: 88, borderRadius: radius.image, backgroundColor: colors.surface }}
            />
          ) : null}
          <View style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="titleMedium">{gearItem?.name ?? 'Equipment'}</AppText>
            <AppText variant="bodyMedium" mono>
              {formatMoney(dailyPrice)}/day
            </AppText>
            <AppText variant="bodySmall" color="textSecondary">
              Deposit {formatMoney(depositAmount)}
            </AppText>
          </View>
        </View>

        {/* Owner summary */}
        {listing.owner && <OwnerSummaryCard owner={listing.owner} compact />}

        <Divider />

        {/* Dates */}
        <View style={{ gap: spacing.md }}>
          <AppText variant="titleSmall">Rental Dates</AppText>
          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <DateInput label="Pickup date" value={startDate} />
            <DateInput label="Return date" value={endDate} />
          </View>
          <RentalCalendar
            startDate={startDate}
            endDate={endDate}
            onChange={(start, end) => {
              setStartDate(start);
              setEndDate(end);
            }}
          />
          <AppText variant="bodySmall" color="textTertiary">
            Tap your pickup day, then your return day.
          </AppText>
          {days > 0 && (
            <AppText variant="bodyMedium" color="textSecondary">
              {days} day{days > 1 ? 's' : ''}
            </AppText>
          )}
        </View>

        {/* Pickup window */}
        <TextInput
          label="Preferred pickup window (optional)"
          value={pickupWindow}
          onChangeText={setPickupWindow}
          placeholder="e.g. Aug 15 9-11 AM"
          hint="When do you plan to pick up the equipment?"
        />

        <Divider />

        {/* Intended use */}
        <TextInput
          label="How will you use this equipment?"
          value={intendedUse}
          onChangeText={setIntendedUse}
          placeholder="e.g. Laptops for a two-day training"
          multiline
          hint="This helps the owner understand your needs"
        />

        <Divider />

        {/* Price breakdown */}
        {days > 0 && (
          <PriceBreakdown
            dailyPrice={dailyPrice}
            days={days}
            rentalCharge={rentalCharge}
            serviceFee={serviceFee}
            protectionFee={0}
            taxes={0}
            totalCharge={totalCharge}
            depositAmount={depositAmount}
          />
        )}

        {/* Payment method placeholder */}
        <Card>
          <View style={{ gap: spacing.sm }}>
            <AppText variant="titleSmall">Payment method</AppText>
            <AppText variant="bodyMedium" color="textTertiary">
              No online payment. You pay the shop when you pick up.
            </AppText>
          </View>
        </Card>

        <Divider />

        {/* Terms acceptance */}
        <View style={{ gap: spacing.md }}>
          <Pressable
            onPress={() => setAgreeToTerms(!agreeToTerms)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreeToTerms }}
            accessibilityLabel="I agree to the terms"
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 }}
          >
            <Ionicons
              name={agreeToTerms ? 'checkbox' : 'square-outline'}
              size={24}
              color={agreeToTerms ? colors.textPrimary : colors.textTertiary}
            />
            <AppText variant="bodyMedium">I agree to the terms</AppText>
          </Pressable>
          <AppText variant="bodySmall" color="textTertiary">
            By agreeing, you accept the shop's rental rules.
          </AppText>
        </View>

        {/* Error */}
        {submitError && (
          <AppText variant="bodyMedium" color="error" accessibilityRole="alert">
            {submitError}
          </AppText>
        )}

        {/* Submit */}
        <AppButton
          title="Submit Rental Request"
          onPress={handleSubmit}
          variant="primary"
          fullWidth
          size="large"
          disabled={!canSubmit}
          loading={createRental.isPending}
        />
        <AppText variant="bodySmall" color="textTertiary" align="center">
          You won't be charged yet. The shop will confirm your request.
        </AppText>
      </ScrollView>
    </Screen>
  );
}

function DateInput({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, gap: spacing.xs }}>
      <AppText variant="bodySmall" color="textTertiary">
        {label}
      </AppText>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 8,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: spacing.md,
          height: 48,
          justifyContent: 'center',
        }}
      >
        <AppText variant="bodyMedium" mono color={value ? 'textPrimary' : 'textTertiary'}>
          {value || 'Not picked'}
        </AppText>
      </View>
    </View>
  );
}
