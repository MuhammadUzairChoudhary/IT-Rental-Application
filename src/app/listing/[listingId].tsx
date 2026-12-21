import { Avatar } from '../../components/ui/Avatar';
import { useShopProfile } from '../../hooks/useProfile';
import React, { useCallback, useRef, useState } from 'react';
import { View, Animated, TouchableOpacity, Text, StatusBar, Dimensions, Image, ScrollView } from 'react-native';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { AppIcon } from '../../components/ui/Icons';
import { BackButton } from '../../components/ui/BackButton';
import { useTheme } from '../../theme/ThemeContext';
import { fontFamilies } from '../../theme/typography';
import { spacing, radius } from '../../theme/spacing';
import { rf } from '../../theme/responsiveFont';
import { useListing } from '../../hooks/useListings';
import { useAuthContext } from '../../features/auth/AuthProvider';
import type { PendingAuthIntent } from '../../types/auth-intent';
import { ROUTES } from '../../constants/routes';
import { getAnalyticsService } from '../../services/analytics';
import { formatMoney } from '../../utils/money';
import { specEntries } from '../../utils/specs';
import { CONDITION_LABELS } from '../../utils/listingForm';


export default function ListingDetailScreen() {
  const { listingId } = useLocalSearchParams<{ listingId: string }>();
  const { colors } = useTheme();
  const { data: shopData } = useListing(listingId ?? '');
  const { data: shop } = useShopProfile(shopData?.ownerId ?? '');
  const { isAuthenticated, setPendingAction } = useAuthContext();
  const { data: listing, isLoading, isError, refetch } = useListing(listingId ?? '');
  const [isSaved, setIsSaved] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);

    const IMAGE_HEIGHT = Dimensions.get('window').height * 0.4;
    const SCREEN_WIDTH = Dimensions.get('window').width;

  const scrollY = useRef(new Animated.Value(0)).current;

  // ── Animated interpolations for collapsible header ──────────────
  const headerBgOpacity = scrollY.interpolate({
    inputRange: [IMAGE_HEIGHT * 0.3, IMAGE_HEIGHT * 0.95],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const collapsedTitleOpacity = scrollY.interpolate({
    inputRange: [IMAGE_HEIGHT * 0.75, IMAGE_HEIGHT * 0.95],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const mainTitleOpacity = scrollY.interpolate({
    inputRange: [IMAGE_HEIGHT * 0.75, IMAGE_HEIGHT * 0.95],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const handleRequestRental = useCallback(() => {
    if (!isAuthenticated) {
      const intent: PendingAuthIntent = {
        type: 'request-rental',
        listingId: listingId ?? '',
      };
      setPendingAction(intent);
      router.push(ROUTES.AUTH.SIGN_IN);
      return;
    }
    getAnalyticsService().trackEvent({
      name: 'rental_request_started',
      params: { listingId: listingId ?? '' },
    });
    router.push(`/rental/request/${listingId}` as any);
  }, [isAuthenticated, listingId, setPendingAction]);

  const handleSaveListing = useCallback(() => {
    if (!isAuthenticated) {
      const intent: PendingAuthIntent = { type: 'save-listing', listingId: listingId ?? '' };
      setPendingAction(intent);
      router.push(ROUTES.AUTH.SIGN_IN);
      return;
    }
    setIsSaved(!isSaved);
    getAnalyticsService().trackEvent({
      name: 'listing_saved',
      params: { listingId: listingId ?? '' },
    });
  }, [isAuthenticated, listingId, setPendingAction, isSaved]);

  const handleShareListing = useCallback(() => {
    getAnalyticsService().trackEvent({
      name: 'listing_shared',
      params: { listingId: listingId ?? '' },
    });
  }, [listingId]);

  // ── Loading / Error states ──────────────────────────────────────────
  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
          <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.graphite300, opacity: 0.3 }} />
          <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(14), color: colors.textSecondary }}>
            Loading listing...
          </Text>
        </View>
      </View>
    );
  }

  if (isError || !listing) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <Stack.Screen
          options={{
            headerShown: true,
            headerTitle: 'Listing',
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.textPrimary,
            headerLeft: () => <BackButton inHeader />,
          }}
        />
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl }}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
          <Text style={{ fontFamily: fontFamilies.inter.medium, fontSize: rf(16), color: colors.textPrimary }}>
            Could not load listing
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            style={{ paddingHorizontal: 24, height: 44, backgroundColor: colors.carbon950, borderRadius: 8, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(14), color: colors.white }}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const gear = listing.gearItem;
  const owner = listing.owner;
  const estTotal = listing.dailyPrice * 3;
  const specs = specEntries(gear?.specifications);
  const heroImages = [...(listing.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <StatusBar barStyle="light-content" />

      {/* ── Header background (animated) ───────────────────── */}
      <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 9, height: 100, backgroundColor: colors.white, opacity: headerBgOpacity }}>
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, backgroundColor: '#E6E0D6' }} />
      </Animated.View>

      {/* ── Fixed header overlay (back, share, save, collapsed title) ── */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingTop: 48, paddingBottom: 16 }}>
        {/* Back button — translucent over the photo, like the share/save actions */}
        <BackButton overContent />

        {/* Collapsed title (appears on scroll) — vertically centered with icons */}
        <Animated.View style={{ position: 'absolute', left: 76, right: 116, top: 48, bottom: 16, opacity: collapsedTitleOpacity, justifyContent: 'center', alignItems: 'center' }}>
          <Text numberOfLines={1} style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(16), lineHeight: rf(22), color: '#16233B' }}>
            {gear?.name ?? 'Listing'}
          </Text>
        </Animated.View>

        {/* Share + Save */}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TouchableOpacity
            onPress={handleShareListing}
            style={{ width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1, borderColor: '#E6E0D6', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}
            accessibilityLabel="Share listing"
          >
            <AppIcon name="share" size={14} color="#16233B" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSaveListing}
            style={{ width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: 1, borderColor: '#E6E0D6', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}
            accessibilityLabel={isSaved ? 'Remove from saved' : 'Save listing'}
          >
            <AppIcon name={isSaved ? 'heart' : 'heart-outline'} size={16} color={isSaved ? '#EF4444' : '#16233B'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Scrollable content (hero image + details) ──────────────── */}
      <Animated.ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 112 }}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* ── Hero Image gallery — 2/5 of screen height ──────────── */}
        <View style={{ width: '100%', height: IMAGE_HEIGHT, backgroundColor: '#E6E0D6' }}>
          {heroImages.length > 0 ? (
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                setHeroIndex(index);
              }}
            >
              {heroImages.map((img) => (
                <View key={img.id} style={{ width: SCREEN_WIDTH, height: IMAGE_HEIGHT }}>
                  <Image
                    source={{ uri: img.storagePath }}
                    style={{ width: '100%', height: '100%' }}
                    resizeMode="cover"
                    accessibilityLabel={`${gear?.name ?? 'Listing'} photo ${heroImages.indexOf(img) + 1}`}
                  />
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={{ flex: 1, backgroundColor: colors.graphite300, opacity: 0.3 }} />
          )}

          {/* Pagination dots */}
          {heroImages.length > 1 && (
            <View style={{ position: 'absolute', bottom: 24, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: 'rgba(22,35,59,0.3)', borderRadius: 9999 }}>
              {heroImages.map((_, i) => (
                <View
                  key={i}
                  style={{ width: 6, height: 6, borderRadius: 9999, backgroundColor: i === heroIndex ? '#1F3A5F' : 'rgba(255,255,255,0.5)' }}
                />
              ))}
            </View>
          )}
        </View>
        {/* ── Listing Info ─────────────────────────────────────────── */}
        <View style={{ paddingHorizontal: spacing.xl, paddingTop: 32, gap: 16 }}>
          {/* Category */}
          <Text style={{ fontFamily: fontFamilies.ibmPlexMono.semiBold, fontSize: rf(10), lineHeight: rf(15), letterSpacing: 1, textTransform: 'uppercase', color: 'rgba(22,35,59,0.68)' }}>
            {gear?.category?.replace('_', ' / ').replace(/\b\w/g, (l) => l.toUpperCase()) ?? ''}
          </Text>

          {/* Title (fades out as user scrolls past image) */}
          <Animated.Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(24), lineHeight: rf(32), letterSpacing: -0.6, color: '#16233B', opacity: mainTitleOpacity }}>
            {gear?.name ?? 'Listing'}
          </Animated.Text>

          {/* Rating + ID badges */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            {/* Rating badge */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, backgroundColor: colors.white, borderWidth: 1, borderColor: '#E6E0D6', borderRadius: 4 }}>
              <Text style={{ fontSize: rf(11.25), color: '#FACC15', lineHeight: rf(12) }}>★</Text>
              <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(10), lineHeight: rf(15), letterSpacing: -0.009, color: '#16233B' }}>
                {owner?.ratingCount
                  ? `${owner.ratingAverage?.toFixed(1)} (${owner.ratingCount} reviews)`
                  : 'No reviews yet'}
              </Text>
            </View>

          </View>
        </View>

        {/* ── Pricing Card ─────────────────────────────────────────── */}
        <View style={{ marginHorizontal: spacing.xl, marginTop: 20, padding: spacing.xl, backgroundColor: '#F7F4EF', borderWidth: 1, borderColor: '#E6E0D6', borderRadius: radius.card }}>
          {/* — Estimated Total Section — */}
          <Text style={{ fontFamily: fontFamilies.ibmPlexMono.semiBold, fontSize: rf(10), lineHeight: rf(15), letterSpacing: 1, textTransform: 'uppercase', color: 'rgba(22,35,59,0.68)', marginBottom: 8 }}>
            Estimated Total
          </Text>

          {/* Price row: €96.00  for 3 days */}
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, marginBottom: 4, flexShrink: 1 }}>
            <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(28), lineHeight: rf(34), letterSpacing: -0.5, color: '#16233B' }}>
              {formatMoney(estTotal)}
            </Text>
            <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: fontFamilies.inter.semiBold, fontSize: rf(14), lineHeight: rf(20), color: 'rgba(22,35,59,0.7)' }}>
              for 3 days
            </Text>
          </View>

          {/* Sub-text: (€32.00 / day) */}
          <Text numberOfLines={1} style={{ flexShrink: 1, fontFamily: fontFamilies.inter.regular, fontSize: rf(12), lineHeight: rf(16), letterSpacing: 0.2, color: 'rgba(22,35,59,0.68)', marginBottom: 20 }}>
            ({formatMoney(listing.dailyPrice)} / day)
          </Text>

          {/* — Divider — */}
          <View style={{ height: 1, backgroundColor: '#ECE6DD', marginBottom: 20 }} />

          {/* — Security Deposit Section — */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text style={{ fontFamily: fontFamilies.ibmPlexMono.semiBold, fontSize: rf(10), lineHeight: rf(15), letterSpacing: 1, textTransform: 'uppercase', color: 'rgba(22,35,59,0.68)' }}>
                Security Deposit
              </Text>
              <AppIcon name="info" size={10} color="rgba(22,35,59,0.68)" />
            </View>
            <Text style={{ fontFamily: fontFamilies.ibmPlexMono.semiBold, fontSize: rf(16), lineHeight: rf(22), letterSpacing: 0.015, color: '#16233B' }}>
              {formatMoney(listing.depositAmount)}
            </Text>
          </View>
        </View>

        {/* ── Specifications the shop entered ─────────────────────── */}
        {specs.length > 0 && (
          <View style={{ paddingHorizontal: spacing.xl, paddingTop: 24, gap: 16 }}>
            <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(12), lineHeight: rf(16), letterSpacing: 1.2, textTransform: 'uppercase', color: '#16233B', paddingBottom: 8 }}>
              Specifications
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: spacing.lg, backgroundColor: '#F7F4EF', borderWidth: 1, borderColor: '#E6E0D6', borderRadius: radius.card }}>
              {specs.map(([label, value]) => (
                <SpecItem key={label} label={label} value={value} />
              ))}
            </View>
          </View>
        )}

        {/* ── Gear Condition ────────────────────────────────────────── */}
        <View style={{ paddingHorizontal: spacing.xl, paddingTop: 24, gap: 16 }}>
          <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(12), lineHeight: rf(16), letterSpacing: 1.2, textTransform: 'uppercase', color: '#16233B', paddingBottom: 8 }}>
            Condition
          </Text>
          <View style={{ flexDirection: 'row', gap: 16, padding: spacing.lg, backgroundColor: '#F7F4EF', borderWidth: 1, borderColor: '#E6E0D6', borderRadius: radius.card }}>
            {/* Icon box */}
            <View style={{ width: 48, height: 48, backgroundColor: 'rgba(31,58,95,0.4)', borderRadius: 4, alignItems: 'center', justifyContent: 'center' }}>
              <AppIcon name="flash" size={24} color="#16233B" />
            </View>
            {/* Text */}
            <View style={{ flex: 1, gap: 4.5 }}>
              <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(14), lineHeight: rf(20), letterSpacing: 0.002, textTransform: 'uppercase', color: '#16233B' }}>
                {gear?.condition ? CONDITION_LABELS[gear.condition] : 'Not stated'}
              </Text>
            </View>
          </View>
        </View>

        {/* ── Shop ───────────────────────────────────────────── */}
        <View style={{ paddingHorizontal: spacing.xl, paddingTop: 24, gap: 16 }}>
          <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(12), lineHeight: rf(16), letterSpacing: 1.2, textTransform: 'uppercase', color: '#16233B', paddingBottom: 8 }}>
            Shop
          </Text>
          <View style={{ padding: spacing.lg, backgroundColor: '#F7F4EF', borderWidth: 1, borderColor: '#E6E0D6', borderRadius: radius.card }}>
            <View style={{ flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
              <View style={{ width: 56, height: 56 }}>
                <Avatar uri={owner?.avatarUrl ?? null} name={owner?.fullName ?? 'Shop'} size={56} />
                {owner?.verificationStatus === 'verified' && (
                  <View style={{ position: 'absolute', right: -4, bottom: -4, width: 20, height: 20, backgroundColor: colors.primary, borderWidth: 2, borderColor: '#F7F4EF', borderRadius: 9999, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontSize: rf(7), color: colors.white, fontWeight: '700' }}>✓</Text>
                  </View>
                )}
              </View>

              {/* Info */}
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(14), lineHeight: rf(20), letterSpacing: 0.007, color: '#16233B' }}>
                  {shop?.shopName ?? owner?.fullName ?? 'Shop'}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={{ fontFamily: fontFamilies.inter.bold, fontSize: rf(10), lineHeight: rf(15), letterSpacing: 0.006, color: 'rgba(22,35,59,0.68)' }}>
                    {owner?.verificationStatus === 'verified' ? 'Verified' : 'Member'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* ── Description ──────────────────────────────────────────── */}
        <View style={{ paddingHorizontal: spacing.xl, paddingTop: 24, gap: 15 }}>
          <View style={{ gap: 4 }}>
            <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(12), lineHeight: rf(16), letterSpacing: 1.2, textTransform: 'uppercase', color: '#16233B' }}>
              Description
            </Text>
            <View style={{ height: 1, backgroundColor: '#ECE6DD' }} />
          </View>
          <Text style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(14), lineHeight: rf(23), color: '#16233B' }}>
            {gear?.description ?? 'No description available.'}
          </Text>
        </View>

        {/* ── The shop's own rental rules ────────────────────────── */}
        {(listing.policies?.length ?? 0) > 0 && (
          <View style={{ paddingHorizontal: spacing.xl, paddingTop: 24, gap: 12, paddingBottom: 32 }}>
            <View style={{ gap: 4 }}>
              <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(12), lineHeight: rf(16), letterSpacing: 1.2, textTransform: 'uppercase', color: '#16233B' }}>
                Rental Rules
              </Text>
              <View style={{ height: 1, backgroundColor: '#ECE6DD' }} />
            </View>
            {listing.policies?.map((policy) => (
              <Text key={policy} style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(12), lineHeight: rf(18), color: 'rgba(22,35,59,0.7)' }}>
                • {policy}
              </Text>
            ))}
          </View>
        )}
      </Animated.ScrollView>

      {/* ── Fixed Bottom Action Bar ────────────────────────────────── */}
      <View style={{ paddingHorizontal: spacing.xl, paddingVertical: 18, backgroundColor: 'rgba(255,255,255,0.9)', borderTopWidth: 1, borderTopColor: '#E6E0D6' }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          {/* Left: Total + price + deposit hint */}
          <View style={{ flex: 1, marginRight: 12 }}>
            <Text style={{ fontFamily: fontFamilies.ibmPlexMono.semiBold, fontSize: rf(9), lineHeight: rf(14), letterSpacing: 0.9, textTransform: 'uppercase', color: 'rgba(22,35,59,0.68)' }}>
              TOTAL (3 DAYS)
            </Text>
            <Text
              numberOfLines={1}
              style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(24), lineHeight: rf(32), letterSpacing: 0.001, color: '#16233B' }}
            >
              {formatMoney(estTotal)}
            </Text>
            <Text numberOfLines={1} style={{ fontFamily: fontFamilies.inter.regular, fontSize: rf(9), lineHeight: rf(14), color: 'rgba(22,35,59,0.68)' }}>
              ({formatMoney(listing.depositAmount)} deposit hold)
            </Text>
          </View>

          {/* Right: Request Rental button */}
          <TouchableOpacity
            onPress={handleRequestRental}
            activeOpacity={0.85}
            style={{
              paddingHorizontal: 24,
              height: 56,
              backgroundColor: colors.primary,
              borderWidth: 1,
              borderColor: colors.primary,
              borderRadius: radius.button,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              shadowColor: 'rgba(31,58,95,0.2)',
              shadowOffset: { width: 0, height: 10 },
              shadowOpacity: 0.3,
              shadowRadius: 15,
              elevation: 6,
            }}
            accessibilityLabel="Rent Now"
          >
            <Text style={{ fontFamily: fontFamilies.spaceGrotesk.bold, fontSize: rf(12), lineHeight: rf(16), letterSpacing: 1.2, textTransform: 'uppercase', color: colors.white }}>
              Rent Now
            </Text>
            <AppIcon name="chevron-right" size={6.25} color={colors.white} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// ── One spec, half the card wide ──
function SpecItem({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <View style={{ width: '50%', paddingVertical: 8, paddingRight: 8 }}>
      <Text style={{ fontFamily: fontFamilies.ibmPlexMono.semiBold, fontSize: rf(10), lineHeight: rf(15), letterSpacing: 1, textTransform: 'uppercase', color: 'rgba(22,35,59,0.68)' }}>
        {label}
      </Text>
      <Text style={{ paddingTop: 4, fontFamily: fontFamilies.ibmPlexMono.semiBold, fontSize: rf(12), lineHeight: rf(20), color: '#16233B' }}>
        {value}
      </Text>
    </View>
  );
}
