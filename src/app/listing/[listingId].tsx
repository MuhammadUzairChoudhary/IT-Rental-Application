import { Fade, SlidingPill } from '../../components/motion';
import React, { useRef, useState } from 'react';
import { Image, Linking, ScrollView, Share, Text, View, useWindowDimensions } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Icon } from '../../features/market/Icon';
import { useEdges } from '../../theme/edges';
import { useListing, useSavedListings, useSetSaved } from '../../hooks/useListings';
import { useShopProfile } from '../../hooks/useProfile';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { ROUTES } from '../../constants/routes';
import { getAnalyticsService } from '../../services/analytics';
import { specEntries } from '../../utils/specs';
import { calculateRentalTerms } from '../../utils/rentalTerms';
import { whatsappUrl } from '../../utils/whatsapp';
import { ob, font } from '../../features/onboarding/ui';
import { GradeChip, PrimaryButton, RoundButton, StockBadge, Stars, goBack, green, page, rs, shadow } from '../../features/market/ui';
import { maxWidthFor } from '../../components/layout/pageLayout';
import { ErrorState } from '../../components/feedback/ErrorState';
import type { PendingAuthIntent } from '../../types/auth-intent';
import { createStyles, z } from '../../theme/scale';
import { fill } from '../../theme/figma';

export default function ListingDetailScreen() {
  const { listingId } = useLocalSearchParams<{ listingId: string }>();
  const insets = useEdges();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const { data: listing, isLoading, isError, refetch } = useListing(listingId ?? '');
  const { data: shop } = useShopProfile(listing?.ownerId ?? '');
  const { user, isAuthenticated, setPendingAction } = useAuthContext();
  const [mode, setMode] = useState<'rent' | 'buy'>('rent');
  const savedUser = isAuthenticated ? (user?.id ?? '') : '';
  const { data: savedListings } = useSavedListings(savedUser);
  const setSaved = useSetSaved(savedUser);
  const [photoIndex, setPhotoIndex] = useState(0);
  const scroller = useRef<ScrollView>(null);

  // The page is at most 900 wide on a PC, so photos are sized to the page.
  const pageWidth = Math.min(windowWidth, maxWidthFor('listing/') ?? windowWidth);
  const photoHeight = windowWidth >= 700 ? Math.min(windowHeight * 0.55, 460) : pageWidth * 0.744;

  if (isLoading || isError || !listing) {
    return (
      <View style={s.root}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={[s.center, { paddingTop: insets.top }]}>
          {isLoading ? <Text style={s.body}>Loading listing...</Text> : <ErrorState onRetry={() => refetch()} />}
          {!isLoading ? <PrimaryButton title="Go back" onPress={goBack} /> : null}
        </View>
      </View>
    );
  }

  const gear = listing.gearItem;
  const photos = [...(listing.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const specs = specEntries(gear?.specifications);
  const canBuy = Boolean(listing.salePrice);
  const mine = user?.id === listing.ownerId;
  const free = listing.availabilityStatus === 'available';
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
        ['Security deposit', 'None for a purchase'],
        ['Inspection', 'Check it at the shop before paying'],
        ['Payment', 'At the shop'],
      ]
    : [
        ['Refundable security deposit', rs(listing.depositAmount)],
        ['Fixed damage price', listing.damageFeeFixed ? `Up to ${rs(listing.damageFeeFixed)}` : 'Ask the shop'],
        ['Late return fee', `${rs(lateFee)} a day`],
      ];

  return (
    <View style={s.root}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ paddingBottom: z(98) + insets.bottom }}>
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
                    <Text style={s.credit}>Rent credit applies if you decide to buy later</Text>
                  ) : null}
                </View>
                <View style={s.rule} />
                <View style={{ gap: z(8) }}>
                  {terms.map(([label, value]) => (
                    <View key={label} style={s.spread}>
                      <Text style={s.term}>{label}</Text>
                      <Text style={s.value}>{value}</Text>
                    </View>
                  ))}
                </View>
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
            <Pressable
              style={s.message}
              accessibilityRole="button"
              onPress={() =>
                phone
                  ? Linking.openURL(whatsappUrl(phone))
                  : router.push(ROUTES.PROFILE(listing.ownerId))
              }
            >
              <Text style={s.messageText}>{phone ? 'Message' : 'View shop'}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <View style={[s.top, { top: insets.top }]}>
        <RoundButton icon="chevronLeft" label="Back" onPress={goBack} />
        <View style={s.row}>
          <RoundButton icon="share" label="Share listing" onPress={share} />
          <RoundButton icon={saved ? 'heartFill' : 'heart'} label={saved ? 'Remove from saved' : 'Save listing'} onPress={save} />
        </View>
      </View>

      <View style={[s.bar, { paddingBottom: insets.bottom }]}>
        <Fade id={buying ? 'buy' : 'rent'} style={{ flex: 1 }}>
          <Text style={s.barPrice}>
            {rs(price)}
            {buying ? '' : '/day'}
          </Text>
          <Text style={s.barSub}>{buying ? 'Pay at the shop' : `Deposit ${rs(listing.depositAmount)}`}</Text>
        </Fade>
        <PrimaryButton
          title={mine ? 'Edit listing' : buying ? 'Buy now' : free ? 'Rent now' : 'Not available'}
          icon={mine || buying || free ? 'arrowRight' : undefined}
          disabled={!mine && !buying && !free}
          onPress={mine ? () => router.push(ROUTES.OWNER.EDIT_LISTING(listing.id)) : act}
          style={{ width: z(200) }}
        />
      </View>
    </View>
  );
}

const s = createStyles({
  root: { flex: 1, backgroundColor: page },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  top: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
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
  body: { fontFamily: font.regular, fontSize: 13, lineHeight: 19, color: ob.secondary },
  value: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 16, color: ob.text },
  heading: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 18, color: ob.text },
  shopName: { flex: 1, fontFamily: font.semiBold, fontSize: 16, lineHeight: 19, color: ob.text },
  verified: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, height: 23, borderRadius: 999, backgroundColor: 'rgba(5,150,105,0.1)' },
  verifiedText: { fontFamily: font.semiBold, fontSize: 12, color: green },
  message: { height: 48, borderRadius: 12, ...fill.tertiary, alignItems: 'center', justifyContent: 'center' },
  messageText: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 20, color: ob.blue },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 12, backgroundColor: ob.white, borderTopWidth: 1, borderTopColor: ob.border },
  barPrice: { fontFamily: font.bold, fontSize: 18, lineHeight: 22, color: ob.text },
  barSub: { fontFamily: font.regular, fontSize: 12, lineHeight: 15, marginTop: 2, color: ob.secondary },
});
