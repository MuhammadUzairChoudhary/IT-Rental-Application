import { Fade, SlidingPill } from '../../components/motion';
import React, { useRef, useState } from 'react';
import { Animated, Image, Linking, ScrollView, Share, Text, View, useWindowDimensions } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Icon } from '../../features/market/Icon';
import { useEdges } from '../../theme/edges';
import { elevation } from '../../theme/elevation';
import { useListing, useSavedListings, useSetSaved } from '../../hooks/useListings';
import { useShopProfile } from '../../hooks/useProfile';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { ROUTES } from '../../constants/routes';
import { rentalRules } from '../../constants/rentalRules';
import { getAnalyticsService } from '../../services/analytics';
import { specEntries } from '../../utils/specs';
import { calculateRentalTerms } from '../../utils/rentalTerms';
import { whatsappUrl } from '../../utils/whatsapp';
import { ob, font } from '../../features/onboarding/ui';
import { GradeChip, PrimaryButton, RoundButton, StockBadge, Stars, goBack, green, page, rs, shadow } from '../../features/market/ui';
import { maxWidthFor } from '../../components/layout/pageLayout';
import { ErrorState } from '../../components/feedback/ErrorState';
import { ListingDetailSkeleton } from '../../components/feedback/ScreenSkeletons';
import { useDeferredReady } from '../../hooks/useDeferredReady';
import { MoneyBreakdown } from '../../components/ui/MoneyBreakdown';
import type { PendingAuthIntent } from '../../types/auth-intent';
import { createStyles, z } from '../../theme/scale';
import { fill, glass } from '../../theme/figma';
import { colors } from '../../theme/colors';

export default function ListingDetailScreen() {
  const { listingId } = useLocalSearchParams<{ listingId: string }>();
  const insets = useEdges();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const ready = useDeferredReady();
  const { data: listing, isLoading, isError, refetch } = useListing(listingId ?? '');
  const { data: shop } = useShopProfile(listing?.ownerId ?? '');
  const { user, isAuthenticated, setPendingAction } = useAuthContext();
  const [mode, setMode] = useState<'rent' | 'buy'>('rent');
  const savedUser = isAuthenticated ? (user?.id ?? '') : '';
  const { data: savedListings } = useSavedListings(savedUser);
  const setSaved = useSetSaved(savedUser);
  const [photoIndex, setPhotoIndex] = useState(0);
  const scroller = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  // The page is at most 900 wide on a PC, so photos are sized to the page.
  const pageWidth = Math.min(windowWidth, maxWidthFor('listing/') ?? windowWidth);
  const photoHeight = windowWidth >= 700 ? Math.min(windowHeight * 0.55, 460) : pageWidth * 0.744;

  if (!ready || isLoading || isError || !listing) {
    const showSkeleton = !ready || isLoading;
    return (
      <View style={s.root}>
        <Stack.Screen options={{ headerShown: false }} />
        {showSkeleton ? (
          <ListingDetailSkeleton topInset={insets.top} />
        ) : (
          <View style={[s.center, { paddingTop: insets.top }]}>
            <ErrorState onRetry={() => refetch()} />
            <PrimaryButton title="Go back" onPress={goBack} />
          </View>
        )}
      </View>
    );
  }

  const gear = listing.gearItem;
  const photos = [...(listing.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const specs = specEntries(gear?.specifications);
  const canBuy = Boolean(listing.salePrice);
  const mine = user?.id === listing.ownerId;
  const free = !rentalRules.enforce || listing.availabilityStatus === 'available';
  const buying = mode === 'buy' && canBuy;
  const price = buying ? listing.salePrice! : listing.dailyPrice;
  const lateFee = calculateRentalTerms(listing, '2026-01-01', '2026-01-02').lateFeePerDay;
  const shopName = shop?.shopName ?? listing.owner?.fullName ?? 'Shop';
  const verified = shop?.verified || listing.owner?.verificationStatus === 'verified';
  const phone = shop?.whatsappNumber ?? shop?.contactPhone;

  const saved = Boolean(savedListings?.some((item) => item.id === listingId));
  const signInFirst = (type: 'request-rental' | 'save-listing') => {
    if (isAuthenticated) return false;
    const intent: PendingAuthIntent = { type, listingId: listing.id };
    setPendingAction(intent);
    router.push(ROUTES.AUTH.SIGN_IN);
    return true;
  };

  const act = () => {
    if (signInFirst('request-rental')) return;
    router.push({ pathname: '/rental/request/[listingId]', params: { listingId: listing.id, mode: buying ? 'buy' : 'rent' } });
  };

  const save = () => {
    if (signInFirst('save-listing')) return;
    setSaved.mutate({ listingId: listing.id, saved: !saved });
    getAnalyticsService().trackEvent({ name: 'listing_saved', params: { listingId: listing.id } });
  };

  // WhatsApp when the shop gave a number, else the in-app chat about this item.
  const message = () => {
    if (phone) {
      Linking.openURL(whatsappUrl(phone));
      return;
    }
    if (isAuthenticated) router.push(ROUTES.CHAT(listing.id));
    else router.push(ROUTES.AUTH.SIGN_IN);
  };

  const share = () => {
    getAnalyticsService().trackEvent({ name: 'listing_shared', params: { listingId: listing.id } });
    Share.share({ message: `${gear?.name ?? 'Equipment'} on RentIT: ${rs(listing.dailyPrice)}/day` }).catch(() => {});
  };

  const showPhoto = (index: number) => {
    scroller.current?.scrollTo({ x: index * pageWidth, animated: true });
    setPhotoIndex(index);
  };

  const terms: [string, string][] = buying
    ? [
        ['Deposit', 'None'],
        ['Inspection', 'At shop before paying'],
        ['Payment', 'Cash or transfer'],
      ]
    : [
        ['Refundable deposit', rs(listing.depositAmount)],
        ['Damage fee', listing.damageFeeFixed ? `Up to ${rs(listing.damageFeeFixed)}` : 'Ask shop'],
        ['Late fee', `${rs(lateFee)}/day`],
      ];

  const headerBg = scrollY.interpolate({
    inputRange: [Math.max(40, photoHeight - 100), Math.max(80, photoHeight - 40)],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });

  return (
    <View style={s.root}>
      <Stack.Screen options={{ headerShown: false }} />
      <Animated.ScrollView
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        contentContainerStyle={{ paddingBottom: z(98) + insets.bottom }}
      >
        <View style={{ width: pageWidth, height: photoHeight, backgroundColor: ob.field }}>
          <ScrollView
            ref={scroller}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => setPhotoIndex(Math.round(e.nativeEvent.contentOffset.x / pageWidth))}
          >
            {photos.map((photo, i) => (
              <Pressable key={photo.id} feel="card" onPress={() => showPhoto((i + 1) % photos.length)} accessibilityLabel="Next photo">
                <Image
                  source={{ uri: photo.storagePath }}
                  style={{ width: pageWidth, height: photoHeight }}
                  resizeMode="cover"
                  accessibilityLabel={`${gear?.name ?? 'Listing'} photo ${i + 1}`}
                />
              </Pressable>
            ))}
          </ScrollView>
          <View style={s.badge}>
            <StockBadge listing={listing} />
          </View>
          {photos.length > 1 ? (
            <View style={s.counter}>
              <Text style={s.counterText}>
                {photoIndex + 1} / {photos.length}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={{ padding: z(16), gap: z(16) }}>
          <View style={{ gap: z(8) }}>
            <View style={s.spread}>
              <Text style={s.title} accessibilityRole="header">
                {gear?.name ?? 'Listing'}
              </Text>
              {gear ? <GradeChip grade={gear.condition} /> : null}
            </View>
            <Stars listing={listing} long />
            <Pressable
              style={[s.row, s.addressRow]}
              accessibilityRole="link"
              onPress={() =>
                Linking.openURL(
                  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop?.address ?? listing.pickupArea ?? shopName)}`,
                )
              }
            >
              <Icon name="location" box={14} color={ob.secondary} />
              <Text style={s.address} numberOfLines={1}>
                {[shop?.address ?? listing.pickupArea, shop?.openingHours && `Open ${shop.openingHours}`].filter(Boolean).join(' · ')}
              </Text>
              <Icon name="arrowUpRight" box={16} color={ob.secondary} />
            </Pressable>
          </View>

          <View style={[s.panel, s.pricing]}>
            <View style={s.toggle}>
              <SlidingPill index={buying ? 1 : 0} count={2} inset={z(4)} gap={z(4)} style={s.optionOn} />
              {(['rent', 'buy'] as const).map((m) => {
                const on = (m === 'buy') === buying;
                const off = m === 'buy' && !canBuy;
                return (
                  <Pressable feel="link"
                    key={m}
                    disabled={off}
                    onPress={() => setMode(m)}
                    style={s.option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on, disabled: off }}
                  >
                    <Text style={[s.optionText, on && s.optionTextOn, off && { color: ob.placeholder }]}>
                      {m === 'rent' ? 'Rent' : canBuy ? 'Buy' : 'Not for sale'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Fade id={buying ? 'buy' : 'rent'}>
              <View style={{ gap: z(14) }}>
                <View style={s.priceBlock}>
                  <View style={s.row}>
                    <Text style={s.price}>{rs(price)}</Text>
                    {!buying ? <Text style={s.per}>/ day</Text> : null}
                  </View>
                  {canBuy && listing.creditPercent > 0 ? (
                    <Text style={s.credit}>Rent credit applies</Text>
                  ) : null}
                </View>
                <View style={s.rule} />
                {buying ? (
                  <View style={{ gap: z(8) }}>
                    {terms.map(([label, value]) => (
                      <View key={label} style={s.spread}>
                        <Text style={s.term}>{label}</Text>
                        <Text style={s.value}>{value}</Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <MoneyBreakdown
                    rentLabel="1-day rent"
                    rentTotal={listing.dailyPrice}
                    depositAmount={listing.depositAmount}
                    damageFee={listing.damageFeeFixed}
                    totalLabel="Due at pickup (1 day)"
                    totalDue={listing.dailyPrice + listing.depositAmount}
                    style={{ padding: 0, borderWidth: 0 }}
                  />
                )}
              </View>
            </Fade>
          </View>

          {specs.length > 0 ? (
            <>
              <View style={s.group}>
                <Text style={s.heading}>Specifications</Text>
                <View style={s.panel}>
                  {specs.map(([label, value]) => (
                    <View key={label} style={s.spread}>
                      <Text style={s.term}>{label}</Text>
                      <Text style={[s.specValue, { flex: 1, textAlign: 'right' }]}>{value}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </>
          ) : null}

          <View style={s.group}>
            <Text style={s.heading}>Description</Text>
            <Text style={s.body}>{gear?.description ?? 'No description yet.'}</Text>
          </View>

          <View style={s.panel}>
            <View style={s.spread}>
              <Text style={s.shopName}>{shopName}</Text>
              {verified ? (
                <View style={s.verified}>
                  <Text style={s.verifiedText}>Verified</Text>
                </View>
              ) : null}
            </View>
            {mine ? null : (
              <Pressable style={s.message} accessibilityRole="button" accessibilityLabel="Message" onPress={message}>
                <Icon name="message" box={17} color={ob.blue} />
                <Text style={s.messageText}>Message</Text>
              </Pressable>
            )}
          </View>
        </View>
      </Animated.ScrollView>

      <View style={[s.topBar, { paddingTop: insets.top }]}>
        <Animated.View
          pointerEvents="none"
          style={[
            s.topBarSolid,
            { opacity: headerBg },
          ]}
        />
        <RoundButton icon="chevronLeft" label="Back" onPress={goBack} />
        <Animated.Text style={[s.topBarTitle, { opacity: headerBg }]} numberOfLines={1}>
          {gear?.name ?? 'Listing'}
        </Animated.Text>
        <View style={s.row}>
          <RoundButton icon="share" label="Share listing" onPress={share} />
          {mine ? (
            <RoundButton icon="pencil" label="Edit listing" onPress={() => router.push(ROUTES.OWNER.EDIT_LISTING(listing.id))} />
          ) : (
            <RoundButton icon={saved ? 'heartFill' : 'heart'} label={saved ? 'Remove from saved' : 'Save listing'} onPress={save} />
          )}
        </View>
      </View>

      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, z(12)) }]}>
        <Fade id={buying ? 'buy' : 'rent'} style={{ flex: 1, gap: z(2) }}>
          <View style={s.barPriceRow}>
            <Text style={s.barPrice}>{rs(price)}</Text>
            {!buying ? <Text style={s.barPer}>/ day</Text> : null}
          </View>
          <Text style={s.barSub}>{buying ? 'Pay at the shop' : `Deposit ${rs(listing.depositAmount)}`}</Text>
        </Fade>
        <PrimaryButton
          title={mine ? 'Edit listing' : buying ? 'Buy now' : free ? 'Rent now' : 'Not available'}
          icon={mine || buying || free ? 'arrowRight' : undefined}
          disabled={!mine && !buying && !free}
          onPress={mine ? () => router.push(ROUTES.OWNER.EDIT_LISTING(listing.id)) : act}
          style={{ paddingHorizontal: z(20) }}
        />
      </View>
    </View>
  );
}

const s = createStyles({
  root: { flex: 1, backgroundColor: page },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10, gap: 10 },
  topBarSolid: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: ob.white, borderBottomWidth: 1, borderBottomColor: ob.border },
  topBarTitle: { flex: 1, fontFamily: font.semiBold, fontSize: 15, color: ob.text, textAlign: 'left' },
  badge: { position: 'absolute', left: 16, bottom: 12 },
  counter: { position: 'absolute', right: 16, bottom: 12, paddingHorizontal: 10, height: 24, borderRadius: 999, justifyContent: 'center', backgroundColor: 'rgba(17,17,19,0.6)' },
  counterText: { fontFamily: font.bold, fontSize: 11, color: ob.white },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, fontFamily: font.bold, fontSize: 22, color: ob.text },
  address: { flexShrink: 1, fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: ob.secondary, textDecorationLine: 'underline' },
  panel: { padding: 16, gap: 10, borderRadius: 16, backgroundColor: ob.white, ...shadow },
  pricing: { gap: 14 },
  addressRow: { height: 20 },
  term: { fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: ob.secondary },
  toggle: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: 12, backgroundColor: ob.field },
  option: { flex: 1, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  optionOn: { borderRadius: 9, backgroundColor: ob.blue },
  optionText: { fontFamily: font.medium, fontSize: 14, color: ob.secondary },
  optionTextOn: { fontFamily: font.semiBold, color: ob.white },
  price: { fontFamily: font.bold, fontSize: 26, lineHeight: 31, color: ob.text },
  per: { fontFamily: font.medium, fontSize: 14, color: ob.secondary, alignSelf: 'flex-end', marginBottom: 4, marginLeft: -2 },
  priceBlock: { gap: 4 },
  group: { gap: 8 },
  specValue: { fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: ob.text },
  credit: { lineHeight: 15, fontFamily: font.medium, fontSize: 12, color: green },
  rule: { height: 1, backgroundColor: ob.border },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 24, color: ob.secondary, maxWidth: 520 },
  value: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 16, color: ob.text },
  heading: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 18, color: ob.text },
  shopName: { flex: 1, fontFamily: font.semiBold, fontSize: 16, lineHeight: 19, color: ob.text },
  verified: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 23, borderRadius: 999, backgroundColor: 'rgba(5,150,105,0.1)' },
  verifiedText: { fontFamily: font.semiBold, fontSize: 12, color: green },
  message: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 48, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(29,78,216,0.25)', backgroundColor: '#EFF6FF' },
  messageText: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 20, color: ob.blue },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.surfaceRaised,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    ...elevation.level2,
  },
  barPriceRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  barPrice: { fontFamily: font.bold, fontSize: 18, lineHeight: 22, color: ob.text, fontVariant: ['tabular-nums'] },
  barPer: { fontFamily: font.medium, fontSize: 14, lineHeight: 18, color: colors.textSecondary },
  barSub: { fontFamily: font.regular, fontSize: 12, lineHeight: 15, color: colors.textSecondary, fontVariant: ['tabular-nums'] },
});
