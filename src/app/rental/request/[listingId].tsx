/**
 * The Rent and Buy steps, drawn as a sheet over the listing (Figma "08 Final").
 * Rent saves a real request. Buying has nowhere to be saved yet, so its last
 * screen says plainly that nothing was sent.
 */
import { SheetScreen, Steps, Tap, type SheetRef } from '../../../components/motion';
import React, { useMemo, useRef, useState } from 'react';
import { Keyboard, Platform, Pressable, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Icon } from '../../../features/market/Icon';
import { SentHero } from '../../../features/market/SentHero';
import { useKeyboardHeight } from '../../../hooks/useKeyboardHeight';
import { useListing } from '../../../hooks/useListings';
import { useCreateRentalRequest, useUserRentals } from '../../../hooks/useRentals';
import { getActiveHostingRentals } from '../../../utils/rentalConflict';
import { useAuthContext } from '../../../features/auth/AuthProvider';
import { useRentalDraftStore } from '../../../stores/useRentalDraftStore';
import { ROUTES } from '../../../constants/routes';
import { getAnalyticsService } from '../../../services/analytics';
import { calculateRentalTerms } from '../../../utils/rentalTerms';
import { RentalCalendar } from '../../../components/rental/RentalCalendar';
import { ob, font } from '../../../features/onboarding/ui';
import { PrimaryButton, RoundButton, goBack, green, page, rs } from '../../../features/market/ui';
import type { PendingAuthIntent } from '../../../types/auth-intent';
import { createStyles, z } from '../../../theme/scale';
import { glass, shadows } from '../../../theme/figma';

const day = (key: string, weekday?: boolean) =>
  new Date(`${key}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(weekday ? { weekday: 'short' } : {}),
  });

export default function RequestScreen() {
  const { listingId, mode } = useLocalSearchParams<{ listingId: string; mode?: 'rent' | 'buy' }>();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const keyboard = useKeyboardHeight();
  // A browser counts only what is left above the keyboard as its window.
  const screenHeight = Platform.OS === 'web' ? windowHeight + keyboard : windowHeight;
  /** A short screen: the calendar is drawn closer together so nothing scrolls. */
  const tight = screenHeight < 660;
  const { isAuthenticated, user, setPendingAction } = useAuthContext();
  const { data: listing, isLoading, isError } = useListing(listingId ?? '');
  const createRental = useCreateRentalRequest();
  const draft = useRentalDraftStore();
  const { data: myRentals } = useUserRentals(user?.id ?? '');
  const hostingBlock = useMemo(
    () => getActiveHostingRentals(myRentals ?? [], user?.id ?? ''),
    [myRentals, user?.id],
  );

  const [step, setStep] = useState(0);
  const [start, setStart] = useState(draft.startDate ?? '');
  const [end, setEnd] = useState(draft.endDate ?? '');
  const [offer, setOffer] = useState<string | null>(null);
  /** As typed, so the box can be empty while a new number is put in. */
  const [count, setCount] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const buying = mode === 'buy' && Boolean(listing?.salePrice);
  const steps = buying ? (['quantity', 'price', 'review'] as const) : (['dates', 'quantity', 'price', 'review'] as const);
  const current = steps[step] ?? 'review';

  // One picked day is a one-day rental.
  const last = end || start;
  const stock = listing?.stock ?? 1;
  const quantity = Math.min(stock, Math.max(1, Number(count) || 1));
  const terms = listing && start ? calculateRentalTerms(listing, start, last, quantity) : null;
  const days = terms && listing ? Math.round(terms.rentalCharge / (listing.dailyPrice * quantity)) : 0;
  const listed = (buying ? listing?.salePrice : listing?.dailyPrice) ?? 0;
  const offerText = offer ?? String(Math.round(listed / 100));
  const offered = Number(offerText || 0) * 100;
  const offeredTotal = (buying ? offered : offered * days) * quantity;
  const listedTotal = (buying ? listed : listed * days) * quantity;
  const saving = listedTotal - offeredTotal;

  const sheet = useRef<SheetRef>(null);
  const close = () => (sheet.current ? sheet.current.dismiss(goBack) : goBack());
  const back = () => (step > 0 ? setStep(step - 1) : close());

  const send = async () => {
    if (!listing) return;
    if (buying) {
      setSent(true);
      return;
    }
    if (!isAuthenticated || !user) {
      draft.setListingId(listing.id);
      draft.setDates(start, last);
      const intent: PendingAuthIntent = { type: 'request-rental', listingId: listing.id };
      setPendingAction(intent);
      router.push(ROUTES.AUTH.SIGN_IN);
      return;
    }
    setError(null);
    try {
      // There is no offer field yet, so the shop reads it in the request note.
      const note =
        offered !== listed
          ? `Price offer: ${rs(offered)} a day (listed ${rs(listed)}).`
          : `Rent at the listed price of ${rs(listed)} a day.`;
      const result = await createRental.mutateAsync({
        listingId: listing.id,
        startDate: start,
        endDate: last,
        intendedUse: note,
        renterId: user.id,
        quantity,
      });
      getAnalyticsService().trackEvent({
        name: 'rental_request_submitted',
        params: { listingId: listing.id, rentalValueMinor: result.rentalCharge, depositMinor: result.depositHold },
      });
      draft.reset();
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The request could not be sent.');
    }
  };

  const offering = offered !== listed;
  const units = `${quantity} unit${quantity === 1 ? '' : 's'}`;
  const rent = offering ? offeredTotal : (terms?.rentalCharge ?? 0);
  const fees = terms?.fees ?? 0;
  const dayCount = `${days} day${days === 1 ? '' : 's'}`;
  const span =
    !start || last === start
      ? start && day(start)
      : start.slice(0, 7) === last.slice(0, 7)
        ? `${day(start)}–${Number(last.slice(8))}`
        : `${day(start)} – ${day(last)}`;

  const name = listing?.gearItem?.name ?? 'Equipment';
  const grade = listing?.gearItem?.condition.toUpperCase();
  const shop = listing?.owner?.fullName ?? 'The shop';

  let body: React.ReactNode;
  let action: React.ReactNode = null;

  if (isLoading) {
    body = <Text style={s.note}>Loading...</Text>;
  } else if (isError || !listing) {
    body = <Text style={s.note}>This item could not be loaded.</Text>;
  } else if (user && listing.ownerId === user.id) {
    body = <Text style={s.title}>This is your own item</Text>;
    action = <PrimaryButton title="Edit this item" onPress={() => router.replace(ROUTES.OWNER.EDIT_LISTING(listing.id))} />;
  } else if (!buying && hostingBlock.length > 0) {
    body = (
      <>
        <Text style={s.title}>You can't request rentals right now</Text>
        <Text style={s.note}>
          One of your own items is rented out. You can request again once it is returned.
        </Text>
      </>
    );
    action = <PrimaryButton title="View my rentals" onPress={() => router.replace(ROUTES.TABS.RENTALS)} />;
  } else if (sent) {
    const next: { label: string; detail: string }[] = buying
      ? [
          { label: 'Message or visit the shop', detail: '' },
          { label: 'Inspect the device', detail: 'Check it before you pay' },
          { label: 'Pay at the shop', detail: 'At shop' },
        ]
      : [
          { label: 'Request sent to shop', detail: '' },
          { label: 'Owner confirms & sends pickup code', detail: 'You’ll see it in My rentals' },
          { label: 'Pick up & pay at shop', detail: `On ${day(start)} · At shop` },
        ];
    body = (
      <>
        <View style={s.hero}>
          {buying ? (
            <View style={s.heroBox}>
              <View style={s.tickRing}>
                <View style={s.tick}>
                  <Icon name="shop" size={26} color={ob.white} />
                </View>
              </View>
            </View>
          ) : (
            <SentHero />
          )}
          <Text style={s.sentTitle}>{buying ? 'Visit the shop to buy' : 'Request sent!'}</Text>
          <Text style={s.sentText}>
            {buying
              ? `Buying in the app isn't switched on yet, so nothing was sent to ${shop}. Take your offer of ${rs(offeredTotal)} for ${name} to the shop.`
              : `${shop} received your ${offering ? 'offer' : 'request'} for ${name} (${units} · ${span}).`}
          </Text>
        </View>
        <View style={s.next}>
          <Text style={s.boxTitle}>Next steps</Text>
          <View style={{ gap: z(4) }}>
            {next.map(({ label, detail }, i) => {
              const done = !buying && i === 0;
              const now = !buying && i === 1;
              const end_ = i === next.length - 1;
              return (
                <View key={label} style={s.step}>
                  <View style={s.track}>
                    <View style={[s.node, done && s.nodeDone, now && s.nodeNext]} />
                    {end_ ? null : <View style={[s.line, done && s.nodeDone]} />}
                  </View>
                  <View style={[s.stepText, !end_ && { paddingBottom: z(6) }]}>
                    <Text style={[s.stepLabel, done && s.stepDone, i === 2 && { color: ob.secondary, fontFamily: font.regular }]}>
                      {label}
                    </Text>
                    {detail ? (
                      <Text style={[s.detail, now && { color: ob.blue }]}>{detail}</Text>
                    ) : null}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </>
    );
    action = buying ? (
      <PrimaryButton title="Done" onPress={close} />
    ) : (
      <PrimaryButton title="View my rentals" onPress={() => router.replace(ROUTES.TABS.RENTALS)} />
    );
  } else if (current === 'dates') {
    body = (
      <>
        <Text style={s.title}>Select rental dates</Text>
        <RentalCalendar
          startDate={start}
          endDate={end}
          compact={tight}
          onChange={(a, b) => {
            setStart(a);
            setEnd(b);
          }}
        />
        <View style={s.rangeRow}>
          <Text style={start ? s.range : s.hint} numberOfLines={1}>
            {!start
              ? 'Pick one day, or a first and last day.'
              : end
                ? `${day(start, true)} → ${day(end, true)}`
                : day(start, true)}
          </Text>
          {days > 0 ? <Text style={s.link}>{dayCount}</Text> : null}
        </View>
      </>
    );
    action = <PrimaryButton title="Next" disabled={!start} onPress={() => setStep(step + 1)} />;
  } else if (current === 'quantity') {
    body = (
      <>
        <Text style={s.title}>Select quantity</Text>
        <View style={s.quantity}>
          <View style={{ gap: z(2) }}>
            <Text style={s.unit}>{buying ? 'Units to buy' : 'Units to rent'}</Text>
            <Text style={s.unitSub}>{`${stock} unit${stock === 1 ? '' : 's'} in stock`}</Text>
          </View>
          <View style={s.stepper}>
            <Tap feel="icon"
              style={s.stepButton}
              disabled={quantity <= 1}
              onPress={() => setCount(String(quantity - 1))}
              accessibilityRole="button"
              accessibilityLabel="One fewer"
            >
              <Text style={[s.sign, quantity <= 1 && { color: ob.secondary }]}>−</Text>
            </Tap>
            <TextInput
              value={count}
              // More than the shop has becomes all that it has.
              onChangeText={(v) => {
                const digits = v.replace(/\D/g, '');
                setCount(digits ? String(Math.min(stock, Math.max(1, Number(digits)))) : '');
              }}
              onBlur={() => setCount(String(quantity))}
              keyboardType="number-pad"
              selectTextOnFocus
              accessibilityLabel="Quantity"
              style={s.count}
            />
            <Tap feel="icon"
              style={s.stepButton}
              disabled={quantity >= stock}
              onPress={() => setCount(String(quantity + 1))}
              accessibilityRole="button"
              accessibilityLabel="One more"
            >
              <Text style={[s.sign, quantity >= stock && { color: ob.secondary }]}>+</Text>
            </Tap>
          </View>
        </View>
        <View style={s.sum}>
          <Line quiet label={buying ? `Unit buy price (${units})` : `Rate (${rs(listed)}/day × ${quantity} × ${dayCount})`} value={rs(listedTotal)} />
          <Line strong label={buying ? 'Purchase subtotal' : 'Rent subtotal'} value={rs(listedTotal)} />
        </View>
      </>
    );
    action = <PrimaryButton title="Next" onPress={() => setStep(step + 1)} />;
  } else if (current === 'price') {
    body = (
      <>
        <Text style={s.title}>Suggest your price</Text>
        <View style={{ gap: z(8) }}>
          <Text style={s.label}>{buying ? 'Your offer per unit' : 'Your offer per unit / day'}</Text>
          <View style={s.offer}>
            <Text style={s.offerText}>Rs. </Text>
            <TextInput
              value={offerText ? Number(offerText).toLocaleString('en-US') : ''}
              onChangeText={(v) => setOffer(v.replace(/\D/g, ''))}
              keyboardType="number-pad"
              accessibilityLabel="Your offer"
              style={[s.offerText, s.offerInput]}
            />
          </View>
        </View>
        <View style={s.sum}>
          <Line quiet label={buying ? `Original price (${units})` : `Original rate (${rs(listed)}/day × ${days}${quantity > 1 ? ` × ${quantity}` : ''})`} value={rs(listedTotal)} />
          <Line strong label={buying ? 'Your offered total' : 'Your offered subtotal'} value={rs(offeredTotal)} />
          {saving > 0 ? <Text style={s.save}>You save {rs(saving)} · Owner can accept or counter</Text> : null}
        </View>
      </>
    );
    action = <PrimaryButton title="Next" disabled={offered <= 0} onPress={() => setStep(step + 1)} />;
  } else {
    body = (
      <>
        <Text style={s.title}>Review & confirm</Text>
        <View style={s.facts}>
          <Line label="Item" value={`${name} · Grade ${grade}`} />
          {!buying ? (
            <Line label="Dates" value={last === start ? `${day(start)} (${dayCount})` : `${day(start)} → ${day(last)} (${dayCount})`} />
          ) : null}
          <Line label="Quantity" value={units} />
          {buying ? <Line label="Inspection" value="At the shop, before paying" /> : null}
        </View>
        {buying ? (
          <View style={{ gap: z(8) }}>
            <View style={[s.card, { gap: z(10) }]}>
              <Line quiet dark label={`Offered price (${units})`} value={rs(offeredTotal)} />
              <Line quiet dark label="Security deposit" value="Rs. 0 (purchase)" />
              <View style={s.rule} />
              <Line strong large label="Total due at shop" value={rs(offeredTotal)} />
            </View>
            <Text style={[s.foot, { lineHeight: z(15) }]}>
              {`Inspect the device and pay in person at ${shop}${listing.pickupArea ? ` (${listing.pickupArea})` : ''}.`}
            </Text>
          </View>
        ) : (
          <>
            <View style={s.card}>
              <View style={{ gap: z(8) }}>
                <Line quiet dark label={`${offering ? 'Offered rent' : 'Rent'} (${rs(offering ? offered : listed)} × ${dayCount}${quantity > 1 ? ` × ${quantity}` : ''})`} value={rs(rent)} />
                {fees > 0 ? <Line quiet dark label="Service fee" value={rs(fees)} /> : null}
                <Line quiet dark label="Refundable deposit" value={rs(listing.depositAmount * quantity)} />
              </View>
              <View style={[s.rule, { marginVertical: z(9.5), marginHorizontal: z(-14) }]} />
              <Line strong large label="Total due at shop" value={rs(rent + fees + listing.depositAmount * quantity)} />
            </View>
            <Text style={s.foot}>
              {`Pay cash or wallet transfer at ${shop}.${listing.damageFeeFixed ? ` Fixed damage price up to ${rs(listing.damageFeeFixed)}/unit.` : ''}${offering ? ' Your price applies once the shop accepts it.' : ''}`}
            </Text>
          </>
        )}
        {error ? (
          <Text style={[s.foot, { color: '#DC2626' }]} accessibilityRole="alert">
            {error}
          </Text>
        ) : null}
      </>
    );
    action = (
      <PrimaryButton
        title={buying ? 'Finish' : createRental.isPending ? 'Sending...' : 'Send rental request'}
        icon={buying ? undefined : 'arrowRight'}
        disabled={createRental.isPending}
        onPress={send}
      />
    );
  }

  // With the number pad open the sheet sits on top of it and is only as tall as
  // what it holds, so the button follows the totals and the title stays on screen.
  const typing = keyboard > 0;

  return (
    <View style={s.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <SheetScreen ref={sheet} onClose={close}>
        <View
          style={[
            s.sheet,
            typing
              ? { height: 'auto', marginBottom: keyboard, paddingBottom: z(12) }
              : { paddingBottom: Math.max(insets.bottom, z(!sent && current === 'dates' ? 10 : 28)) },
          ]}
        >
          {!sent ? (
            <View style={s.progress}>
              {steps.map((id, i) => (
                <View key={id} style={[s.bar, i <= step && { backgroundColor: ob.blue }]} />
              ))}
            </View>
          ) : null}
          {/* Touching the sheet outside the price field puts the number pad away. */}
          <Pressable style={[s.body, sent && { paddingTop: z(10) }, typing && { paddingBottom: z(12) }]} onPress={Keyboard.dismiss} accessible={false}>
            <View style={s.grabber} />
            <View style={s.header}>
              {step > 0 && !sent ? <RoundButton small icon="chevronLeft" label="Previous step" onPress={back} /> : <View />}
              <RoundButton small icon="xmark" label="Close" onPress={close} />
            </View>
          </Pressable>
          <Steps order={sent ? steps.length : step} style={{ flexGrow: 1 }}>
            <View style={[s.content, { gap: z(sent ? 16 : 12) }]}>{body}</View>
            {/* While typing, the same space as between the price field and the totals. */}
            <View style={typing ? { height: z(12) } : { flexGrow: 1, minHeight: z(16) }} />
            <View style={s.footer}>{action}</View>
          </Steps>
        </View>
      </SheetScreen>
    </View>
  );
}

/** A label and its amount: `quiet` for workings, `strong` for a subtotal or total. */
function Line({ label, value, quiet, dark, strong, large }: { label: string; value: string; quiet?: boolean; dark?: boolean; strong?: boolean; large?: boolean }) {
  return (
    <View style={[s.line_, strong && { alignItems: 'center' }]}>
      <Text style={strong ? [s.strong, large && s.strongLarge] : s.small}>{label}</Text>
      <Text
        numberOfLines={1}
        style={[strong ? [s.total, large && s.totalLarge] : [s.value, quiet && s.amount, quiet && !dark && { color: ob.secondary }], { flexShrink: 1, textAlign: 'right' }]}
      >
        {value}
      </Text>
    </View>
  );
}

const s = createStyles({
  screen: { flex: 1 },
  sheet: { width: '100%', maxWidth: 480, height: 553, maxHeight: '100%', alignSelf: 'center', backgroundColor: 'rgba(255,255,255,0.97)', borderTopLeftRadius: 24, borderTopRightRadius: 24, ...shadows.sheet, ...glass(12) },
  progress: { flexDirection: 'row', gap: 6, paddingTop: 10, paddingHorizontal: 24 },
  bar: { flex: 1, height: 4, borderRadius: 999, backgroundColor: ob.border },
  body: { paddingTop: 12, paddingHorizontal: 20, paddingBottom: 16, gap: 16, cursor: 'auto' },
  content: { paddingHorizontal: 20 },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 999, backgroundColor: '#D1D1D6' },
  header: { height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footer: { paddingHorizontal: 20 },
  title: { fontFamily: font.bold, fontSize: 20, lineHeight: 24, color: ob.text },
  note: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: ob.secondary },
  rangeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingTop: 4 },
  range: { flexShrink: 1, fontFamily: font.medium, fontSize: 14, lineHeight: 17, color: ob.text },
  hint: { flexShrink: 1, fontFamily: font.regular, fontSize: 13, lineHeight: 17, color: ob.secondary },
  link: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 17, color: ob.blue },
  quantity: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.white },
  unit: { fontFamily: font.semiBold, fontSize: 15, lineHeight: 18, color: ob.text },
  unitSub: { fontFamily: font.regular, fontSize: 12, lineHeight: 15, color: ob.secondary },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 3, borderRadius: 10, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.field },
  stepButton: { width: 30, height: 30, borderRadius: 8, backgroundColor: ob.white, alignItems: 'center', justifyContent: 'center' },
  sign: { fontFamily: font.semiBold, fontSize: 16, lineHeight: 19, color: ob.text },
  count: { width: 34, height: 30, padding: 0, textAlign: 'center', ...({ outlineStyle: 'none' } as object), fontFamily: font.semiBold, fontSize: 14, lineHeight: 18, color: ob.text },
  sum: { padding: 14, gap: 8, borderRadius: 14, backgroundColor: ob.field },
  facts: { padding: 14, gap: 10, borderRadius: 14, backgroundColor: ob.field },
  card: { padding: 14, borderRadius: 14, borderWidth: 1, borderColor: ob.border, backgroundColor: ob.white },
  rule: { height: 1, backgroundColor: ob.border },
  line_: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  small: { flexShrink: 1, fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: ob.secondary },
  value: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 16, color: ob.text },
  amount: { fontFamily: font.medium },
  strong: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 14, lineHeight: 17, color: ob.text },
  strongLarge: { fontSize: 15, lineHeight: 18 },
  total: { fontFamily: font.bold, fontSize: 18, lineHeight: 22, color: ob.blue },
  totalLarge: { fontSize: 20, lineHeight: 24 },
  label: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 17, color: ob.text },
  offer: { flexDirection: 'row', alignItems: 'center', height: 48, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(29,78,216,0.6)', backgroundColor: 'rgba(239,246,255,0.9)', ...shadows.soft },
  offerText: { fontFamily: font.medium, fontSize: 14, lineHeight: 19, color: ob.text },
  offerInput: { flex: 1, minWidth: 0, padding: 0 },
  save: { fontFamily: font.medium, fontSize: 12, lineHeight: 15, color: green },
  foot: { fontFamily: font.regular, fontSize: 12, lineHeight: 17, color: ob.secondary },
  hero: { alignItems: 'center', gap: 12 },
  heroBox: { width: 160, height: 96, alignItems: 'center', justifyContent: 'center' },
  tickRing: { width: 92, height: 92, borderRadius: 46, backgroundColor: ob.soft, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 56, height: 56, borderRadius: 28, backgroundColor: ob.blue, alignItems: 'center', justifyContent: 'center' },
  sentTitle: { fontFamily: font.bold, fontSize: 22, lineHeight: 27, color: ob.text, textAlign: 'center' },
  sentText: { fontFamily: font.regular, fontSize: 13, lineHeight: 16, color: ob.secondary, textAlign: 'center' },
  next: { paddingHorizontal: 16, paddingVertical: 14, gap: 12, borderRadius: 14, backgroundColor: ob.field },
  boxTitle: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 16, color: ob.text },
  step: { flexDirection: 'row', gap: 12 },
  track: { width: 16, alignItems: 'center', paddingTop: 3 },
  node: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#D1D1D6' },
  nodeDone: { backgroundColor: green },
  nodeNext: { backgroundColor: ob.white, borderWidth: 2.5, borderColor: ob.blue },
  line: { flex: 1, width: 2, marginBottom: -7, backgroundColor: ob.border },
  stepText: { flex: 1, gap: 2 },
  stepLabel: { fontFamily: font.medium, fontSize: 13, lineHeight: 16, color: ob.text },
  stepDone: { fontFamily: font.semiBold },
  detail: { fontFamily: font.medium, fontSize: 11, lineHeight: 13, color: '#8C8C99' },
});
