import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useEdges } from '../../theme/edges';
import { AlpineDialog } from '../../components/ui/AlpineDialog';
import { ErrorState } from '../../components/feedback/ErrorState';
import { LoadingState } from '../../components/feedback/LoadingState';
import { Icon } from '../../features/market/Icon';
import { RoundButton, goBack, page, rs } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { ActionButton, Chip, Thumb, ink, line, muted, tint, type Action } from '../../features/rentals/ui';
import { useRentalActions } from '../../features/rentals/actions';
import { RateSheet } from '../../features/rentals/RateSheet';
import {
  chipOf,
  dateRange,
  daysLate,
  notesOf,
  offerPerDay,
  phaseOf,
  pickupCode,
  rentalDays,
  shortDate,
  type Phase, unitsNote,
} from '../../features/rentals/view';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useRental } from '../../hooks/useRentals';
import { ROUTES } from '../../constants/routes';
import { specEntries } from '../../utils/specs';
import { createStyles, z } from '../../theme/scale';
import type { Rental } from '../../types/rental';

const green = '#059669';
const blue = '#1D4ED8';

interface Row {
  label: string;
  value: string;
  color?: string;
}

interface Step {
  steps: string[];
  /** The step in progress; past the end once all are done. */
  current: number;
}

function timeline(phase: Phase): Step | null {
  const before = ['Requested', 'Confirmed', 'Picked up', 'Return'];
  const after = ['Picked up', 'Returned', 'Checked', 'Complete'];
  if (phase === 'out') return { steps: before, current: 2 };
  if (phase === 'returned') return { steps: after, current: 1 };
  if (phase === 'checked') return { steps: after, current: 2 };
  if (phase === 'completed') return { steps: after, current: 4 };
  return null;
}

function describe(rental: Rental, phase: Phase) {
  const days = rentalDays(rental);
  const span = `${dateRange(rental)} (${days} day${days === 1 ? '' : 's'})${unitsNote(rental)}`;
  const paid = rental.rentalCharge + rental.fees;
  const due = rental.dueDate ?? rental.endDate;
  const salePrice = rental.listing?.salePrice ?? null;
  const notes = notesOf(rental);

  let aside = '';
  let headline = '';
  let note = '';
  let rows: Row[] = [];
  let total: Row = { label: '', value: '' };

  switch (phase) {
    case 'pending':
    case 'counter':
      aside = shortDate(rental.createdAt);
      headline = phase === 'counter' ? 'The shop sent a counter-offer' : 'Waiting for the shop to answer';
      note = 'Nothing is charged until you pick the item up at the shop.';
      rows = [
        { label: 'Requested dates', value: span },
        { label: 'Your offer', value: `${rs(offerPerDay(rental) ?? 0)}/day` },
        ...(notes.counterOfferPerDay
          ? [{ label: 'Shop counter-offer', value: `${rs(notes.counterOfferPerDay)}/day`, color: '#C2410C' }]
          : []),
      ];
      total = { label: 'Total at listed price', value: rs(paid + rental.depositHold) };
      break;
    case 'confirmed':
      aside = rental.pickupWindow ?? shortDate(rental.startDate);
      headline = 'Ready for pickup at shop';
      rows = [
        { label: 'Rental dates', value: span },
        { label: 'Rent total', value: rs(paid) },
        { label: 'Refundable deposit', value: rs(rental.depositHold) },
      ];
      total = { label: 'Total due at pickup', value: rs(paid + rental.depositHold) };
      break;
    case 'out':
      aside = `Ends ${shortDate(rental.endDate)}`;
      headline = `Return due ${shortDate(due)}${rental.returnWindow ? ` · ${rental.returnWindow}` : ''}`;
      rows = [
        { label: 'Rental period', value: span },
        { label: 'Rent paid', value: rs(paid) },
        { label: 'Refundable deposit', value: `${rs(rental.depositHold)} (held)` },
      ];
      total = salePrice
        ? { label: 'Buy-instead price', value: rs(Math.max(0, salePrice - rental.rentToOwnCreditApplied)), color: blue }
        : { label: 'Total paid', value: rs(paid) };
      break;
    case 'overdue': {
      const late = daysLate(rental);
      const fee = (rental.lateFeePerDay ?? 0) * late;
      aside = `Due ${shortDate(due)}`;
      headline = late ? `${late} day${late === 1 ? '' : 's'} overdue · Return today` : 'Overdue · Return today';
      note = `A late fee of ${rs(rental.lateFeePerDay ?? 0)} applies per day until it is returned at the shop.`;
      rows = [
        { label: 'Original return', value: shortDate(due) },
        { label: 'Late fee so far', value: `+${rs(fee)}`, color: '#C2410C' },
        { label: 'Deposit held', value: rs(rental.depositHold) },
      ];
      total = { label: 'Est. deposit return', value: rs(Math.max(0, rental.depositHold - fee)) };
      break;
    }
    case 'returned':
      aside = shortDate(rental.updatedAt);
      headline = 'Returned · Condition check in progress';
      rows = [
        { label: 'Rental period', value: span },
        { label: 'Rent paid', value: rs(paid) },
        { label: 'Deposit held', value: rs(rental.depositHold) },
      ];
      total = { label: 'Condition check', value: 'In progress' };
      break;
    case 'checked':
      aside = `Checked ${shortDate(rental.updatedAt)}`;
      headline = 'Condition passed · Deposit ready';
      rows = [
        { label: 'Condition check', value: 'Passed', color: green },
        { label: 'Damage deductions', value: rs(0) },
      ];
      total = { label: 'Deposit to release', value: rs(rental.depositHold), color: green };
      break;
    case 'completed':
      aside = shortDate(rental.updatedAt);
      headline = 'Completed · Deposit returned';
      rows = [
        { label: 'Rental period', value: span },
        { label: 'Rent paid', value: rs(paid) },
        { label: 'Deposit returned', value: `${rs(rental.depositHold)} (full)`, color: green },
      ];
      total = { label: 'Final rental cost', value: rs(paid) };
      break;
    case 'declined':
      aside = shortDate(rental.updatedAt);
      headline = 'Request declined by shop';
      note = notes.declineReason ? `Reason: ${notes.declineReason}` : "The shop couldn't take this booking.";
      rows = [
        { label: 'Requested dates', value: span },
        { label: 'Your offer', value: `${rs(offerPerDay(rental) ?? 0)}/day` },
      ];
      total = { label: 'Amount charged', value: rs(0) };
      break;
    case 'cancelled':
      aside = shortDate(rental.updatedAt);
      headline = 'Request cancelled';
      note = 'Cancelled before pickup. No deposit was collected.';
      rows = [{ label: 'Requested dates', value: span }];
      total = { label: 'Cancellation fee', value: rs(0) };
      break;
    case 'bought': {
      const credit = rental.rentToOwnCreditApplied;
      aside = shortDate(rental.convertedToPurchaseAt ?? rental.updatedAt);
      headline = 'Purchased with rent credit';
      rows = [
        { label: 'Buy price', value: rs(salePrice ?? 0) },
        { label: 'Rent credit applied', value: `-${rs(credit)}`, color: green },
        { label: 'Deposit settled', value: 'Applied to balance' },
      ];
      total = { label: 'Final price paid', value: rs(Math.max(0, (salePrice ?? 0) - credit)) };
      break;
    }
  }
  return { aside, headline, note, rows, total };
}

export default function RentalDetailScreen() {
  const { rentalId } = useLocalSearchParams<{ rentalId: string }>();
  const insets = useEdges();
  const { user } = useAuthContext();
  const { data: rental, isLoading, isError, refetch } = useRental(rentalId ?? '');
  const act = useRentalActions();
  const [rating, setRating] = useState<Rental | null>(null);

  const nav = (
    <View style={s.nav}>
      <Stack.Screen options={{ headerShown: false }} />
      <RoundButton small icon="chevronLeft" label="Back" onPress={goBack} />
    </View>
  );
  const heading = <Text style={s.pageTitle}>Rental details</Text>;

  if (isLoading || isError || !rental) {
    return (
      <View style={[s.screen, { paddingTop: insets.top }]}>
        <View style={s.content}>
          {nav}
          {heading}
          {isLoading ? <LoadingState /> : <ErrorState onRetry={() => refetch()} />}
        </View>
      </View>
    );
  }

  const phase = phaseOf(rental);
  const { aside, headline, note, rows, total } = describe(rental, phase);
  const track = timeline(phase);
  const gear = rental.listing?.gearItem;
  const specs = specEntries(gear?.specifications)
    .slice(0, 2)
    .map(([, value]) => value)
    .join(' / ');
  const isShop = user?.id === rental.ownerId;

  const message: Action = { label: 'Message shop', kind: 'neutral', icon: 'message', onPress: () => act.chat(rental) };
  const directions = (kind: Action['kind']): Action => ({
    label: 'Directions',
    kind,
    icon: 'location',
    onPress: () => act.directions(rental),
  });
  const rate: Action = { label: 'Rate experience', kind: 'primary', icon: 'starFill', onPress: () => setRating(rental) };
  const later = (label: string, kind: Action['kind'], what: string): Action => ({
    label,
    kind,
    onPress: () => act.soon(what),
  });

  const actions: Record<Phase, Action[]> = {
    pending: [{ label: 'Cancel', kind: 'neutral', onPress: () => act.askCancel(rental) }, { ...message, kind: 'primary' }],
    counter: [
      { label: 'Decline', kind: 'neutral', onPress: () => act.askCancel(rental) },
      { label: 'Accept offer', kind: 'primary', onPress: () => act.chat(rental) },
    ],
    confirmed: [directions('neutral'), later('View agreement', 'primary', 'The agreement')],
    out: [
      later('Extend', 'neutral', 'Extending a rental'),
      rental.listing?.salePrice ? later('Buy instead', 'primary', 'Buying instead') : { ...message, kind: 'primary' },
    ],
    overdue: [message, directions('primary')],
    returned: [message, later('View agreement', 'primary', 'The agreement')],
    checked: [later('View photos', 'neutral', 'Viewing photos'), later('Confirm release', 'primary', 'Releasing the deposit')],
    completed: [{ label: 'Rent again', kind: 'neutral', onPress: () => act.listing(rental) }, rate],
    declined: [{ label: 'Browse similar', kind: 'primary', onPress: act.browse }],
    cancelled: [{ label: 'Browse equipment', kind: 'primary', onPress: act.browse }],
    bought: [later('View receipt', 'neutral', 'The receipt'), rate],
  };

  const bar: Action[] = isShop
    ? [{ label: 'Manage in rental requests', kind: 'primary', onPress: () => router.push(ROUTES.OWNER.REQUESTS) }]
    : actions[phase];

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {nav}
        {heading}

        <Pressable feel="card"
          style={s.item}
          onPress={() => act.listing(rental)}
          accessibilityRole="button"
          accessibilityLabel="View the item"
        >
          <Thumb size="detail" uri={rental.listing?.images?.[0]?.storagePath} />
          <View style={{ flex: 1, gap: z(4) }}>
            <Text style={s.name}>{gear?.name ?? 'Equipment'}</Text>
            <Text style={s.units}>{['1 unit', rental.owner?.fullName].filter(Boolean).join(' · ')}</Text>
            <Text style={s.specs}>
              {[gear ? `Grade ${gear.condition.toUpperCase()}` : '', specs, rental.listing?.pickupArea]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>
          <View style={s.chevron}>
            <Icon name="chevronRight" box={15} color={ink} />
          </View>
        </Pressable>

        <View style={[s.card, { gap: z(14) }]}>
          <View style={s.spread}>
            <Chip {...chipOf(rental)} />
            <Text style={s.aside}>{aside}</Text>
          </View>
          <Text style={s.headline}>{headline}</Text>
          {phase === 'confirmed' ? (
            <View style={[s.well, s.spread]}>
              <View style={{ flexShrink: 1, gap: z(2) }}>
                <Text style={s.codeLabel}>Pickup code</Text>
                <Text style={s.codeHint}>Show with CNIC at counter</Text>
              </View>
              <Text style={s.code}>{pickupCode(rental)}</Text>
            </View>
          ) : null}
          {note ? (
            <View style={s.well}>
              <Text style={s.note}>{note}</Text>
            </View>
          ) : null}
          {track ? <Timeline {...track} /> : null}
        </View>

        <View style={[s.card, { gap: z(12) }]}>
          <Text style={s.heading}>Summary</Text>
          {rows.map((row) => (
            <View key={row.label} style={s.spread}>
              <Text style={s.rowLabel}>{row.label}</Text>
              <Text style={[s.rowValue, row.color ? { color: row.color } : null]}>{row.value}</Text>
            </View>
          ))}
          <View style={s.rule} />
          <View style={s.spread}>
            <Text style={s.heading}>{total.label}</Text>
            <Text style={[s.total, total.color ? { color: total.color } : null]}>{total.value}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, z(32)) }]}>
        <View style={s.barRow}>
          {bar.map((action) => (
            <ActionButton key={action.label} height={44} {...action} />
          ))}
        </View>
      </View>

      <AlpineDialog {...act.dialog} />
      <RateSheet rental={rating} userId={user?.id ?? ''} onClose={() => setRating(null)} />
    </View>
  );
}

/** Done steps are ticked green, the one in progress is ringed blue. */
function Timeline({ steps, current }: Step) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {steps.map((label, i) => {
        const done = i < current;
        const now = i === current;
        return (
          <View key={label} style={s.step}>
            <View style={s.track}>
              <View style={[s.join, i === 0 && s.hidden, i <= current && { backgroundColor: green }]} />
              <View style={s.marker}>
                {done ? (
                  <View style={s.done}>
                    <Icon name="check" box={10} size={10} color="#FFFFFF" />
                  </View>
                ) : now ? (
                  <View style={s.now}>
                    <View style={s.nowDot} />
                  </View>
                ) : (
                  <View style={s.todo} />
                )}
              </View>
              <View style={[s.join, i === steps.length - 1 && s.hidden, done && { backgroundColor: green }]} />
            </View>
            <Text style={[s.stepText, done && s.stepDone, now && s.stepNow]}>{label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const card = {
  padding: 16,
  borderRadius: 16,
  backgroundColor: '#FFFFFF',
  boxShadow: '0px 4px 14px rgba(15,23,42,0.05)',
};

const s = createStyles({
  screen: { flex: 1, backgroundColor: page },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, gap: 16 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { fontFamily: font.bold, fontSize: 22, color: ink },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: '#FFFFFF',
    boxShadow: '0px 2px 8px rgba(15,23,42,0.04)',
  },
  name: { fontFamily: font.bold, fontSize: 16, color: ink },
  units: { fontFamily: font.medium, fontSize: 13, color: '#374151' },
  specs: { fontFamily: font.regular, fontSize: 12, color: muted },
  chevron: { width: 28, height: 28, borderRadius: 14, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' },
  card,
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  aside: { flexShrink: 1, fontFamily: font.medium, fontSize: 12, color: muted, textAlign: 'right' },
  headline: { fontFamily: font.bold, fontSize: 16.5, color: ink },
  well: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: tint },
  note: { fontFamily: font.regular, fontSize: 12.5, color: muted },
  codeLabel: { fontFamily: font.medium, fontSize: 11.5, color: muted },
  codeHint: { fontFamily: font.regular, fontSize: 12, color: muted },
  code: { fontFamily: font.bold, fontSize: 22, color: blue },
  step: { flex: 1, alignItems: 'center', gap: 6 },
  track: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', height: 20 },
  join: { flex: 1, height: 2, backgroundColor: line },
  hidden: { opacity: 0 },
  marker: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  done: { width: 18, height: 18, borderRadius: 9, backgroundColor: green, alignItems: 'center', justifyContent: 'center' },
  now: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: blue, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  nowDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: blue },
  todo: { width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: line, backgroundColor: '#FFFFFF' },
  stepText: { fontFamily: font.regular, fontSize: 11, color: '#94A3B8', textAlign: 'center' },
  stepDone: { fontFamily: font.semiBold, color: ink },
  stepNow: { fontFamily: font.semiBold, color: blue },
  heading: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 14, color: ink },
  rowLabel: { fontFamily: font.regular, fontSize: 13, color: muted },
  rowValue: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 13, color: ink, textAlign: 'right' },
  rule: { height: 1, backgroundColor: line },
  total: { fontFamily: font.bold, fontSize: 15, color: ink },
  bar: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: line, backgroundColor: '#FFFFFF' },
  barRow: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 520, alignSelf: 'center' },
});
