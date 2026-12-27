import React, { useMemo } from 'react';
import { View, ScrollView, Image, Text } from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useEdges } from '../../theme/edges';
import { useTheme } from '../../theme/ThemeContext';
import { BackButton } from '../../components/ui/BackButton';
import { Avatar } from '../../components/ui/Avatar';
import { AppText } from '../../components/ui/AppText';
import { Card } from '../../components/ui/Card';
import { ProfileHero } from '../../components/ui/ProfileHero';
import { AvailabilityBadge } from '../../components/ui/AvailabilityBadge';
import { MoneyText } from '../../components/ui/MoneyText';
import { AlpinePressable } from '../../components/ui/AlpinePressable';
import { ListingCardSkeleton } from '../../components/ui/ListingCardSkeleton';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { EmptyState } from '../../components/feedback/EmptyState';
import { useProfile } from '../../hooks/useProfile';
import { useOwnerListings } from '../../hooks/useListings';
import { useUserRentals } from '../../hooks/useRentals';
import { isUserActivelyRenting } from '../../utils/rentalConflict';
import { spacing, radius } from '../../theme/spacing';
import { fontFamilies, typeScale } from '../../theme/typography';
import { rf } from '../../theme/responsiveFont';
import { formatPresence, formatRelativeTime } from '../../utils/format';
import { formatMoney } from '../../utils/money';
import { ROUTES } from '../../constants/routes';
import { useUserReviews } from '../../hooks/useReviews';
import { getProfileTrustBadges } from '../../utils/profile';
import type { Review } from '../../types/review';
import type { Listing } from '../../types/listing';
import { z } from '../../theme/scale';

// ── Section heading — same treatment as the Account tab ───────────────────
function SectionTitle({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  return <Text style={[typeScale.subtitle, { color: colors.textSecondary }]}>{children}</Text>;
}

/** Compact gear row — image, name, price/day + availability, chevron. */
function ListingRow({
  listing,
  onPress,
}: {
  listing: Listing;
  onPress: (id: string) => void;
}) {
  const { colors } = useTheme();
  const gear = listing.gearItem;
  const thumb = listing.images?.[0]?.storagePath ?? null;

  return (
    <AlpinePressable pressedScale={0.975}
      onPress={() => onPress(listing.id)}
      pressedStyle={{ backgroundColor: colors.surface }}
      accessibilityRole="button"
      accessibilityLabel={`${gear?.name ?? 'Listing'} — ${formatMoney(listing.dailyPrice, { showCode: true })} per day`}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: z(spacing.md),
          padding: z(spacing.md),
          backgroundColor: colors.surfaceElevated,
          borderRadius: z(radius.card),
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        {thumb ? (
          <Image
            source={{ uri: thumb }}
            style={{
              width: z(64),
              height: z(64),
              borderRadius: z(radius.image),
              backgroundColor: colors.surface,
            }}
            resizeMode="cover"
            accessibilityRole="image"
            accessibilityLabel={gear?.name ?? 'Listing'}
          />
        ) : (
          <View
            style={{
              width: z(64),
              height: z(64),
              borderRadius: z(radius.image),
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Ionicons name="cube-outline" size={z(24)} color={colors.textTertiary} />
          </View>
        )}
        <View style={{ flex: 1, minWidth: 0, gap: z(2) }}>
          <AppText variant="titleSmall" numberOfLines={1}>
            {gear?.name ?? 'Unknown item'}
          </AppText>
          <AppText variant="bodySmall" color="textSecondary" numberOfLines={1}>
            {[gear?.brand, gear?.model].filter(Boolean).join(' ')}
          </AppText>
          <MoneyText variant="dailyPrice" minorUnits={listing.dailyPrice} style={{ marginTop: z(2) }} />
        </View>
        <View style={{ alignItems: 'flex-end', gap: z(spacing.sm) }}>
          <AvailabilityBadge status={listing.availabilityStatus} />
          <Ionicons name="chevron-forward" size={z(14)} color={colors.graphite500} />
        </View>
      </View>
    </AlpinePressable>
  );
}

/** Single review — reviewer identity, rating breakdown, feedback, date. */
function ReviewCard({ review }: { review: Review }) {
  const { colors } = useTheme();
  const reviewer = review.reviewer;

  const breakdown: { label: string; value: number }[] = [
    { label: 'Communication', value: review.rating.communication },
    { label: 'Reliability', value: review.rating.reliability },
    { label: 'Equipment', value: review.rating.equipmentCondition },
  ];

  return (
    <Card testID="review-card">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(spacing.md) }}>
        <Avatar uri={reviewer?.avatarUrl ?? null} name={reviewer?.fullName ?? 'Member'} size="sm" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <AppText variant="titleSmall" numberOfLines={1}>
            {reviewer?.fullName ?? 'RentIT member'}
          </AppText>
          <AppText variant="bodySmall" color="textSecondary">
            {formatRelativeTime(review.createdAt)}
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: z(spacing.xs) }}>
          <Ionicons name="star" size={z(14)} color={colors.warning} />
          <Text style={[typeScale.monoBody, { color: colors.textPrimary }]}>
            {review.rating.overall.toFixed(1)}
          </Text>
        </View>
      </View>

      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: z(spacing.lg),
          marginTop: z(spacing.md),
        }}
      >
        {breakdown.map((b) => (
          <View key={b.label} style={{ gap: z(2) }}>
            <Text style={[typeScale.monoMicro, { color: colors.textTertiary }]}>{b.label}</Text>
            <Text style={[typeScale.monoBody, { color: colors.textPrimary }]}>
              {b.value.toFixed(1)} / 5
            </Text>
          </View>
        ))}
      </View>

      {review.feedback && (
        <AppText variant="bodyMedium" color="textSecondary" style={{ marginTop: z(spacing.md) }}>
          {review.feedback}
        </AppText>
      )}
    </Card>
  );
}

export default function ProfileScreen() {
  const { userId } = useLocalSearchParams<{ userId: string }>();
  const { colors } = useTheme();
  const insets = useEdges();

  const {
    data: profile,
    isLoading: profileLoading,
    isError: profileError,
    refetch: refetchProfile,
  } = useProfile(userId ?? '');
  const {
    data: listings = [],
    isLoading: listingsLoading,
    isError: listingsError,
    refetch: refetchListings,
  } = useOwnerListings(userId ?? '');

  // Anti-sub-letting rule: while this member is actively renting gear, their
  // own listings are hidden from the app until the rental is returned.
  const { data: userRentals } = useUserRentals(userId ?? '');
  const listingsHidden = isUserActivelyRenting(userRentals ?? [], userId ?? '');
  const visibleListings = listingsHidden ? [] : listings;

  const { data: fetchedReviews } = useUserReviews(userId ?? '');
  const reviews = fetchedReviews ?? [];

  const presence = formatPresence(profile?.lastActiveAt ?? null);
  const trustBadges = profile ? getProfileTrustBadges(profile) : [];
  const memberSince = useMemo(() => {
    if (!profile?.createdAt) return '';
    return new Date(profile.createdAt).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [profile?.createdAt]);
  const firstName = (profile?.fullName ?? 'this member').split(' ')[0];

  const openListing = (id: string) => router.push(ROUTES.LISTING(id));

  // ── Full-page states ────────────────────────────────────────────────
  if (profileLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <LoadingState message="Loading profile..." />
      </View>
    );
  }

  if (profileError) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <ErrorState onRetry={() => refetchProfile()} />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={{ paddingTop: insets.top, paddingHorizontal: z(spacing.lg) }}>
          <BackButton />
        </View>
        <EmptyState icon="person-outline" title="Member not found" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* ── Custom header — same back button as the detail pages ───── */}
      <View
        style={{
          paddingTop: insets.top,
          paddingBottom: z(spacing.sm),
          paddingHorizontal: z(spacing.lg),
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <BackButton />
        <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: z(spacing.sm) }}>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: fontFamilies.spaceGrotesk.bold,
              fontSize: rf(z(15)),
              lineHeight: rf(z(20)),
              color: colors.textPrimary,
            }}
          >
            {profile.fullName}
          </Text>
        </View>
        <View style={{ width: z(40) }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: z(spacing.xxxxl), gap: z(spacing.xxl) }}
        showsVerticalScrollIndicator={false}
      >
        {/* ══ 1. HERO — common centered profile header ══════════════════ */}
        <View style={{ paddingHorizontal: z(spacing.lg), paddingTop: z(spacing.sm) }}>
          <ProfileHero
            testID="profile-hero"
            name={profile.fullName}
            avatarUrl={profile.avatarUrl}
            verified={profile.verificationStatus === 'verified'}
            location={profile.location}
            presence={presence}
            bio={profile.bio}
            memberSince={memberSince}
            trustBadges={trustBadges}
            rating={
              profile.ratingAverage !== null
                ? { average: profile.ratingAverage, count: profile.ratingCount }
                : null
            }
            listingCount={listings.length}
          />
        </View>

        {/* ══ 2. GEAR BY {name} ═══════════════════════════════════════ */}
        <View style={{ paddingHorizontal: z(spacing.lg), gap: z(spacing.md) }}>
          <SectionTitle>
            Gear by {firstName}
            {visibleListings.length > 0 ? ` (${visibleListings.length})` : ''}
          </SectionTitle>

          {listingsLoading ? (
            <View style={{ gap: z(spacing.md) }}>
              <ListingCardSkeleton />
              <ListingCardSkeleton />
            </View>
          ) : listingsError ? (
            <ErrorState
              title="Could not load items"
              message="Your connection may have dropped. Try again."
              onRetry={() => refetchListings()}
            />
          ) : listingsHidden ? (
            <View style={{ minHeight: z(220), justifyContent: 'center' }}>
              <EmptyState
                icon="shield-outline"
                title="Listings hidden while renting"
                description="This member is currently renting equipment, so their listings are hidden until their rental is returned."
              />
            </View>
          ) : visibleListings.length === 0 ? (
            <View style={{ minHeight: z(220), justifyContent: 'center' }}>
              <EmptyState
                icon="briefcase-outline"
                title="Nothing listed yet"
                description="This member hasn't listed anything yet."
              />
            </View>
          ) : (
            <View style={{ gap: z(spacing.md) }}>
              {visibleListings.map((listing) => (
                <ListingRow key={listing.id} listing={listing} onPress={openListing} />
              ))}
            </View>
          )}
        </View>

        {/* ══ 3. REVIEWS ═════════════════════════════════════════════ */}
        <View style={{ paddingHorizontal: z(spacing.lg), gap: z(spacing.md) }}>
          <SectionTitle>Reviews ({reviews.length})</SectionTitle>
          {reviews.length === 0 ? (
            <View style={{ minHeight: z(220), justifyContent: 'center' }}>
              <EmptyState
                icon="star-outline"
                title="No reviews yet"
                description="Reviews appear here after completed rentals."
              />
            </View>
          ) : (
            <View style={{ gap: z(spacing.md) }}>
              {reviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
