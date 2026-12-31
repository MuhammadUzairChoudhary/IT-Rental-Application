import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Stack, useLocalSearchParams, router } from 'expo-router';
import { useEdges } from '../../theme/edges';
import { elevation } from '../../theme/elevation';
import { ErrorState } from '../../components/feedback/ErrorState';
import { RentalDetailSkeleton } from '../../components/feedback/ScreenSkeletons';
import { useDeferredReady } from '../../hooks/useDeferredReady';
import { DetailHeader } from '../../features/rentals/DetailHeader';
import { MoneyBreakdown } from '../../components/ui/MoneyBreakdown';
import { Icon } from '../../features/market/Icon';
import { goBack, page, rs } from '../../features/market/ui';
import { font } from '../../features/onboarding/ui';
import { ActionButton, Chip, Thumb, ink, line, muted, tint, type Action } from '../../features/rentals/ui';
import { useRentalActions } from '../../features/rentals/actions';
import { RenterSheets } from '../../features/rentals/RenterSheets';
import { RateSheet } from '../../features/rentals/RateSheet';
import { STEP_BLUE, STEP_GREEN, STEP_GREY, STEP_ORANGE, STEP_RED, Timeline, type Step } from '../../features/rentals/Timeline';
import { OwnerRental } from '../../features/owner/OwnerRental';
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
  type Phase,
  ago,
  clockOf,
} from '../../features/rentals/view';
import { useAuthContext } from '../../features/auth/AuthProvider';
import { useRental } from '../../hooks/useRentals';
import { ROUTES } from '../../constants/routes';
import { specEntries } from '../../utils/specs';
import { createStyles, z } from '../../theme/scale';
import type { Rental } from '../../types/rental';
import { colors } from '../../theme/colors';

const green = colors.success;
const blue = colors.accent;

interface Row {
  label: string;
  value: string;
  color?: string;
}

/** The five steps of a rental as the renter reads them. */
function timeline(rental: Rental, phase: Phase): Step[] {
  const notes = notesOf(rental);
  const due = shortDate(rental.dueDate ?? rental.endDate);
  const picked = shortDate(rental.startDate);
  const back = shortDate(notes.returnedAt ?? rental.dueDate ?? rental.endDate);
  const done = ['Request sent', 'Picked up', 'Returned', 'Deposit settled', 'Completed'];
  const next = ['Request sent', 'Pick up', 'Return', 'Settle deposit', 'Complete'];
  const notesDone = ['Accepted', picked, back, 'Refunded', 'Closed'];

  const at = (current: number, note: string, color: string): Step[] =>
    next.map((label, i) => {
      if (i < current) return { label: done[i]!, state: 'done', note: notesDone[i] };
      if (i === current) return { label, state: 'current', note, color };
      return { label, state: 'todo', note: i === 2 && current > 0 ? `Due ${due}` : undefined };
    });

  switch (phase) {
    case 'pending':
      return at(0, 'Awaiting shop', STEP_BLUE);
    case 'counter':
      return at(0, 'Counter-offer', STEP_ORANGE);
    case 'confirmed':
      return at(1, `Show code ${pickupCode(rental)}`, STEP_BLUE);
    case 'out':
      return at(2, `Due ${due}`, STEP_GREEN);
    case 'overdue':
      return at(2, `Overdue +${daysLate(rental)} day${daysLate(rental) === 1 ? '' : 's'}`, STEP_RED);
    case 'returned':
      return at(3, 'Awaiting check', STEP_ORANGE);
    case 'checked': {
      const kept = (notes.damageFee ?? 0) + (notes.lateFee ?? 0);
      return at(3, `Releasing ${rs(Math.max(0, rental.depositHold - kept))}`, STEP_ORANGE);
    }
    case 'completed':
      return done.map((label, i) => ({ label, state: 'done', note: notesDone[i] }));
    case 'declined':
      return at(0, 'Declined by shop', STEP_RED);
    case 'cancelled':
      return at(0, 'Cancelled', STEP_GREY);
    case 'bought':
      return done.map((label, i) => ({ label, state: 'done', note: i === 2 ? 'Bought out' : i === 4 ? 'Owned' : notesDone[i] }));
  }
}

function describe(rental: Rental, phase: Phase) {
  const days = rentalDays(rental);
  const span = `${dateRange(rental)} (${days} day${days === 1 ? '' : 's'})`;
  const units = rental.quantity ?? 1;
  const today = (value: string) => shortDate(value) === shortDate(new Date().toISOString());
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
    case 'pending': {
      const offer = offerPerDay(rental) ?? rental.listing?.dailyPrice ?? 0;
      aside = `Sent ${ago(rental.createdAt)}`;
      headline = 'Waiting for shop confirmation';
      rows = [
        { label: 'Rental dates', value: span },
        { label: 'Your offer', value: `${rs(offer)}/day${units > 1 ? ` × ${units}` : ''}` },
        { label: 'Refundable deposit', value: `${rs(rental.depositHold)} (at pickup)` },
      ];
      total = { label: 'Due at pickup', value: rs(offer * days * units + rental.fees + rental.depositHold) };
      break;
    }
    case 'counter':
      aside = shortDate(rental.createdAt);
      headline = 'The shop sent a counter-offer';
      note = 'Nothing is charged until you pick the item up at the shop.';
      rows = [
        { label: 'Requested dates', value: span },
        { label: 'Your offer', value: `${rs(offerPerDay(rental) ?? 0)}/day` },
        ...(notes.counterOfferPerDay
          ? [{ label: 'Shop counter-offer', value: `${rs(notes.counterOfferPerDay)}/day`, color: colors.warning }]
          : []),
      ];
      total = { label: 'Total at listed price', value: rs(paid + rental.depositHold) };
      break;
    case 'confirmed':
      {
        const by = clockOf(rental.pickupWindow, 'end');
        const day = today(rental.startDate) ? '' : `${shortDate(rental.startDate)}`;
        aside = by ? (day ? `${day} · by ${by}` : `By ${by}`) : shortDate(rental.startDate);
      }
      headline = 'Ready for pickup at shop';
      rows = [
        { label: 'Rental dates', value: span },
        { label: 'Bring to pickup', value: 'Copy of CNIC' },
        { label: 'Rent total', value: rs(paid) },
        { label: 'Refundable deposit', value: rs(rental.depositHold) },
      ];
      total = { label: 'Total due at pickup', value: rs(paid + rental.depositHold) };
      break;
    case 'out':
      aside = `Ends ${shortDate(rental.endDate)}`;
      headline = `Return due ${shortDate(due)}${clockOf(rental.returnWindow, 'end') ? ` by ${clockOf(rental.returnWindow, 'end')}` : ''}`;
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
      const daily = rental.listing?.dailyPrice ?? 0;
      const times = daily ? Math.round(((rental.lateFeePerDay ?? 0) / daily) * 10) / 10 : 0;
      const time = clockOf(rental.returnWindow, 'end');
      aside = `Due ${shortDate(due)}`;
      headline = late ? `${late} day${late === 1 ? '' : 's'} overdue · Return today` : 'Overdue · Return today';
      note = times
        ? `Late fee of ${times}× daily rate applies per day until returned at shop.`
        : `Late fee of ${rs(rental.lateFeePerDay ?? 0)} applies per day until returned at shop.`;
      rows = [
        { label: 'Original return', value: `${shortDate(due)}${time ? ` · ${time}` : ''}` },
        { label: times ? `Late fee (${times}× daily)` : 'Late fee', value: `+${rs(fee)}`, color: colors.warning },
        { label: 'Deposit held', value: rs(rental.depositHold) },
      ];
      total = { label: 'Est. deposit return', value: rs(Math.max(0, rental.depositHold - fee)) };
      break;
    }
    case 'returned':
      aside = ago(notes.returnedAt ?? rental.updatedAt);
      headline = 'Returned · Condition check in progress';
      rows = [
        { label: 'Rental period', value: span },
        { label: 'Rent paid', value: rs(paid) },
        { label: 'Deposit held', value: rs(rental.depositHold) },
      ];
      total = { label: 'Condition check', value: 'In progress' };
      break;
    case 'checked': {
      const damage = notes.damageFee ?? 0;
      const late = notes.lateFee ?? 0;
      aside = today(rental.updatedAt) ? 'Checked today' : `Checked ${shortDate(rental.updatedAt)}`;
      headline = damage ? 'Damage recorded · Deposit ready' : 'Condition passed · Deposit ready';
      rows = [
        { label: 'Condition check', value: damage ? notes.damageNote || 'Damage found' : 'Matches pickup photos', color: damage ? colors.warning : green },
        { label: 'Damage deductions', value: rs(damage) },
        ...(late ? [{ label: 'Late fee', value: rs(late) }] : []),
      ];
      total = { label: 'Deposit to release', value: rs(Math.max(0, rental.depositHold - damage - late)), color: green };
      break;
    }
    case 'completed': {
      const kept = (notes.damageFee ?? 0) + (notes.lateFee ?? 0);
      aside = shortDate(rental.updatedAt);
      headline = 'Completed · Deposit returned';
      rows = [
        { label: 'Rental period', value: span },
        { label: 'Rent paid', value: rs(paid) },
        { label: 'Deposit returned', value: kept ? rs(Math.max(0, rental.depositHold - kept)) : `${rs(rental.depositHold)} (full)`, color: green },
      ];
      total = { label: 'Final rental cost', value: rs(paid + kept) };
      break;
    }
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
  const ready = useDeferredReady();
  const { data: rental, isLoading, isError, refetch } = useRental(rentalId ?? '');
  const act = useRentalActions();
  const [rating, setRating] = useState<Rental | null>(null);

  const nav = (
    <View>
      <Stack.Screen options={{ headerShown: false }} />
      <DetailHeader title="Rental details" />
    </View>
  );
  if (!ready || isLoading || isError || !rental) {
    const showSkeleton = !ready || isLoading;
    return (
      <View style={[s.screen, { paddingTop: insets.top }]}>
        <View style={s.content}>
          {nav}
          {showSkeleton ? <RentalDetailSkeleton /> : <ErrorState onRetry={() => refetch()} />}
        </View>
      </View>
    );
  }

  if (user?.id === rental.ownerId) return <OwnerRental rental={rental} />;

  const phase = phaseOf(rental);
  const { aside, headline, note, rows, total } = describe(rental, phase);
  const track = timeline(rental, phase);
  const gear = rental.listing?.gearItem;
  const specs = specEntries(gear?.specifications)
    .slice(0, 2)
    .map(([, value]) => value)
    .join(' / ');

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

  const agreement: Action = { label: 'View agreement', kind: 'primary', onPress: () => act.agreement(rental) };

  const actions: Record<Phase, Action[]> = {
    pending: [{ label: 'Cancel request', kind: 'neutral', onPress: () => act.askCancel(rental) }, { ...message, kind: 'primary' }],
    counter: [
      { label: 'Decline', kind: 'neutral', onPress: () => act.askCancel(rental) },
      { label: 'Accept offer', kind: 'primary', onPress: () => act.chat(rental) },
    ],
    confirmed: [directions('neutral'), agreement],
    out: [
      { label: 'Extend', kind: 'neutral', onPress: () => act.extend(rental) },
      rental.listing?.salePrice ? later('Buy instead', 'primary', 'Buying instead') : { ...message, kind: 'primary' },
    ],
    overdue: [message, directions('primary')],
    returned: [message, agreement],
    checked: [later('View photos', 'neutral', 'Viewing photos'), later('Confirm release', 'primary', 'Releasing the deposit')],
    completed: [{ label: 'Rent again', kind: 'neutral', onPress: () => act.listing(rental) }, rate],
    declined: [{ label: 'Browse similar', kind: 'primary', onPress: act.browse }],
    cancelled: [{ label: 'Browse equipment', kind: 'primary', onPress: act.browse }],
    bought: [later('View receipt', 'neutral', 'The receipt'), rate],
  };

  const bar = actions[phase];

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        {nav}

        <Pressable feel="card"
          style={s.item}
          onPress={() => act.listing(rental)}
          accessibilityRole="button"
          accessibilityLabel="View the item"
        >
          <Thumb size="detail" uri={rental.listing?.images?.[0]?.storagePath} />
          <View style={{ flex: 1, gap: z(4) }}>
            <Text style={s.name}>{gear?.name ?? 'Equipment'}</Text>
            <Text style={s.units}>
              {[phase === 'declined' ? '' : `${rental.quantity ?? 1} unit${(rental.quantity ?? 1) === 1 ? '' : 's'}`, rental.owner?.fullName].filter(Boolean).join(' · ')}
            </Text>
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
            <Pressable
              feel="card"
              onPress={() => router.push(ROUTES.PICKUP_CODE(rental.id))}
              style={[s.well, s.spread, { minHeight: z(56), borderWidth: 1, borderColor: ink }]}
              accessibilityRole="button"
              accessibilityLabel={`Show pickup code ${pickupCode(rental)} full screen`}
            >
              <View style={{ flexShrink: 1, gap: z(2) }}>
                <Text style={[s.codeLabel, { color: ink }]}>Pickup code</Text>
                <Text style={[s.codeHint, { color: ink }]}>Tap to enlarge · Show with CNIC</Text>
              </View>
              <Text style={[s.code, { color: ink }]}>{pickupCode(rental)}</Text>
            </Pressable>
          ) : null}
          {note ? (
            <View style={s.well}>
              <Text style={s.note}>{note}</Text>
            </View>
          ) : null}
          <Timeline steps={track} />
        </View>

        {phase === 'pending' || phase === 'confirmed' || phase === 'out' || phase === 'overdue' ? (
          <MoneyBreakdown
            rentLabel={`Rent (${dateRange(rental)})`}
            rentTotal={rental.rentalCharge + rental.fees}
            depositAmount={rental.depositHold}
            damageFee={rental.listing?.damageFeeFixed ?? 0}
            totalLabel={total.label}
            totalDue={rental.rentalCharge + rental.fees + (phase === 'pending' || phase === 'confirmed' ? rental.depositHold : 0)}
          />
        ) : (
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
        )}
      </ScrollView>

      <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, z(32)) }]}>
        <View style={s.barRow}>
          {bar.map((action) => (
            <ActionButton key={action.label} height={44} {...action} />
          ))}
        </View>
      </View>

      <RenterSheets {...act.sheets} />
      <RateSheet rental={rating} userId={user?.id ?? ''} onClose={() => setRating(null)} />
    </View>
  );
}

const card = {
  padding: 16,
  borderRadius: 16,
  backgroundColor: colors.surface,
  borderWidth: 1,
  borderColor: line,
};

const s = createStyles({
  screen: { flex: 1, backgroundColor: page },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, gap: 16 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: line,
    backgroundColor: colors.surface,
  },
  name: { fontFamily: font.bold, fontSize: 16, color: ink },
  units: { fontFamily: font.medium, fontSize: 13, color: colors.textSecondary },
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
  heading: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 14, color: ink },
  rowLabel: { fontFamily: font.regular, fontSize: 13, color: muted },
  rowValue: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 13, color: ink, textAlign: 'right' },
  rule: { height: 1, backgroundColor: line },
  total: { fontFamily: font.bold, fontSize: 15, color: ink },
  bar: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: line, backgroundColor: colors.surface },
  barRow: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 520, alignSelf: 'center' },
});
