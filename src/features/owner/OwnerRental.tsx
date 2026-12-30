/** One rental as the shop sees it, from the request to the deposit going back (Figma "08 Final"). */
import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Sheet, Tap as Pressable } from '../../components/motion';
import { AlpineDialog } from '../../components/ui/AlpineDialog';
import { PageHeader } from '../../components/ui/PageHeader';
import { Money } from '../addItem/ui';
import { Icon } from '../market/Icon';
import { page, rs } from '../market/ui';
import { font, ob } from '../onboarding/ui';
import { RateSheet } from '../rentals/RateSheet';
import { STEP_BLUE, STEP_GREEN, STEP_GREY, STEP_ORANGE, STEP_RED, Timeline, type Step } from '../rentals/Timeline';
import { ActionButton, Thumb, type Action } from '../rentals/ui';
import { dateRange, daysLate, notesOf, offerPerDay, pickupCode, rentalDays, shortDate, toDate, type RentalNotes, type Tone } from '../rentals/view';
import { clockOf, daysEarly, extensionCost, ownerMoney, ownerStage, STAGE_CHIPS, type OwnerStage } from './stages';
import { useAuthContext } from '../auth/AuthProvider';
import { useUpdateRental } from '../../hooks/useRentals';
import { useToast } from '../../providers/ToastProvider';
import { ROUTES } from '../../constants/routes';
import { isMockDataEnabled } from '../../constants/env';
import { useEdges } from '../../theme/edges';
import { createStyles, z } from '../../theme/scale';
import type { Rental, UpdateRentalInput } from '../../types/rental';

const ink = '#0B0F17';
const slate = '#64748B';
const line = '#E5E7EB';

const CHIP: Record<Tone, { bg: string; fg: string }> = {
  green: { bg: '#F0FDF4', fg: STEP_GREEN },
  blue: { bg: '#EFF6FF', fg: STEP_BLUE },
  orange: { bg: '#FFFBEB', fg: STEP_ORANGE },
  red: { bg: '#FEF2F2', fg: STEP_RED },
  grey: { bg: '#F3F4F6', fg: STEP_GREY },
};

const DECLINE_REASONS = ['Already booked for those dates', 'Item needs repair', 'Dates do not work for us', 'Could not verify the renter'];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** A plain date this many days later, as the database keeps it. */
function addDays(value: string, days: number): string {
  const date = toDate(value);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function headline(rental: Rental, stage: OwnerStage): string {
  const due = rental.dueDate ?? rental.endDate;
  const notes = notesOf(rental);
  const money = ownerMoney(rental);
  switch (stage) {
    case 'review':
      return '';
    case 'countered':
      return `Waiting for an answer to ${rs(notes.counterOfferPerDay ?? 0)}/day`;
    case 'handover': {
      const time = clockOf(rental.pickupWindow, 'start');
      return `Pickup scheduled ${shortDate(rental.startDate)}${time ? ` · ${time}` : ''}`;
    }
    case 'out':
    case 'dueToday': {
      const time = clockOf(rental.returnWindow, 'end');
      return `Return due ${stage === 'dueToday' ? 'today' : shortDate(due)}${time ? ` by ${time}` : ''}`;
    }
    case 'overdue': {
      const late = daysLate(rental);
      return late ? `Overdue by ${plural(late, 'day')} · Due ${shortDate(due)}` : `Overdue · Due ${shortDate(due)}`;
    }
    case 'extension': {
      const days = notes.extendDays ?? 0;
      return `Renter requested +${plural(days, 'day')} (to ${shortDate(addDays(due, days))})`;
    }
    case 'buy':
      return 'Renter wants to buy this item';
    case 'inspect':
      return 'Item returned · Complete inspection';
    case 'early':
      return `Returned ${plural(daysEarly(rental), 'day')} early · Inspect`;
    case 'release':
      return money.damage + money.late ? `Inspection done · ${rs(money.damage + money.late)} deduction` : 'Inspection done · No deductions';
    case 'completed':
      return money.damage + money.late ? 'Rental completed · Deposit settled' : 'Rental completed · Deposit refunded';
    case 'declined':
      return 'You declined this request';
    case 'cancelled':
      return 'Rental cancelled';
    case 'sold':
      return 'The renter bought this item';
  }
}

/** The five steps as they stand at this stage. */
function steps(rental: Rental, stage: OwnerStage): Step[] {
  const notes = notesOf(rental);
  const money = ownerMoney(rental);
  const due = rental.dueDate ?? rental.endDate;
  const names = ['Request accepted', 'Handed over', 'Item received back', 'Inspect & settle deposit', 'Complete'];
  const pending = ['Accept request', 'Hand over', 'Receive item back', 'Inspect & settle deposit', 'Complete'];
  const dates = [shortDate(rental.createdAt), shortDate(rental.startDate), shortDate(notes.returnedAt ?? due), '', ''];

  const at = (current: number, note: string, color: string): Step[] =>
    names.map((name, i) => {
      if (i < current) return { label: name, state: 'done', note: dates[i] };
      if (i === current) return { label: pending[i]!, state: 'current', note, color };
      return { label: pending[i]!, state: 'todo', note: i === 2 ? shortDate(due) : undefined };
    });

  switch (stage) {
    case 'review':
    case 'countered':
      return at(0, 'Waiting', STEP_BLUE);
    case 'handover':
      return at(1, 'Awaiting pickup', STEP_BLUE);
    case 'out':
    case 'dueToday':
      return at(2, `Due ${shortDate(due)}`, STEP_GREEN);
    case 'overdue':
      return at(2, `Overdue +${plural(daysLate(rental), 'day')}`, STEP_RED);
    case 'extension':
      return at(2, `Extend ${shortDate(due)} → ${shortDate(addDays(due, notes.extendDays ?? 0))}`, STEP_BLUE);
    case 'buy':
      return at(2, 'Buy-out requested', STEP_BLUE);
    case 'early':
      dates[2] = `${dates[2]} (${plural(daysEarly(rental), 'day')} early)`;
      return at(3, 'Action needed', STEP_ORANGE);
    case 'inspect':
      return at(3, 'Action needed', STEP_ORANGE);
    case 'release':
      return at(3, `Release ${rs(money.refund)}`, STEP_ORANGE);
    case 'completed':
      return ['Request accepted', 'Handed over', 'Item received back', 'Inspected & deposit settled', 'Completed'].map((label, i) => ({
        label,
        state: 'done',
        note: i === 3 ? (money.refund ? 'Refunded' : 'Kept') : i === 4 ? 'Closed' : dates[i],
      }));
    case 'declined':
      return at(0, 'Declined by you', STEP_RED);
    case 'cancelled':
      return at(0, 'Cancelled', STEP_GREY);
    case 'sold':
      return ['Request accepted', 'Handed over', 'Bought out', 'Deposit settled', 'Completed'].map((label, i) => ({
        label,
        state: 'done',
        note: i < 2 ? dates[i] : i === 4 ? 'Sold' : undefined,
      }));
  }
}

interface Row {
  label: string;
  value: string;
  color?: string;
}

interface Summary {
  title: string;
  rows: Row[];
  total?: Row;
  /** A line above the total. */
  rule?: boolean;
}

function summary(rental: Rental, stage: OwnerStage): Summary {
  const m = ownerMoney(rental);
  const notes = notesOf(rental);
  const days = rentalDays(rental);
  const units = rental.quantity ?? 1;
  const due = rental.dueDate ?? rental.endDate;
  const time = clockOf(rental.returnWindow, 'end');
  const dueAt = `${shortDate(due)}${time ? ` · ${time}` : ''}`;
  const held: Row = { label: 'Deposit held', value: rs(m.deposit) };

  switch (stage) {
    case 'review':
    case 'countered': {
      const listed = rental.listing?.dailyPrice ?? 0;
      const offer = offerPerDay(rental) ?? listed;
      const total = offer === listed || !isMockDataEnabled() ? m.rent : offer * days * units;
      return {
        title: 'Request details',
        rows: [
          { label: 'Dates', value: `${dateRange(rental)} (${plural(days, 'day')})` },
          { label: 'Quantity', value: plural(units, 'unit') },
          {
            label: "Renter's offer",
            value: offer === listed ? `${rs(offer)}/day` : `${rs(offer)}/day (Originally ${rs(listed)})`,
            color: offer === listed ? undefined : STEP_BLUE,
          },
          { label: 'Deposit at pickup', value: rs(m.deposit) },
        ],
        total: { label: `Total rent (${plural(days, 'day')} × ${units})`, value: rs(total) },
        rule: true,
      };
    }
    case 'handover':
      return {
        title: 'Pickup checklist',
        rows: [
          { label: 'Verification', value: "Enter renter's code" },
          { label: 'Rent settlement', value: rs(m.rent) },
          { label: 'Deposit to collect', value: rs(m.deposit) },
        ],
      };
    case 'out':
    case 'dueToday':
      return {
        title: 'Summary',
        rows: [{ label: 'Rent settled', value: rs(m.rent), color: STEP_GREEN }, held],
        total: { label: 'Return due', value: dueAt },
      };
    case 'overdue':
      return {
        title: 'Late charges',
        rows: [
          { label: 'Original rent', value: `${rs(m.rent)} (Settled)` },
          { label: `Late fee (${plural(daysLate(rental), 'day')} × ${units})`, value: `+${rs(m.late)}`, color: STEP_RED },
          held,
        ],
        total: { label: 'Balance to settle', value: rs(m.late), color: STEP_RED },
        rule: true,
      };
    case 'extension': {
      const extra = notes.extendDays ?? 0;
      const next = shortDate(addDays(due, extra));
      return {
        title: 'Extension details',
        rows: [
          { label: 'Current return', value: dueAt },
          { label: 'Requested return', value: `${next}${time ? ` · ${time}` : ''} (+${plural(extra, 'day')})` },
          { label: `Additional rent (${plural(extra, 'day')} × ${units})`, value: `+${rs(extensionCost(rental, extra))}`, color: STEP_BLUE },
        ],
        total: { label: 'Deposit held', value: `${rs(m.deposit)} (Unchanged)` },
        rule: true,
      };
    }
    case 'buy': {
      const price = (rental.listing?.salePrice ?? 0) * units;
      return {
        title: 'Buy-out calculation',
        rows: [
          { label: 'Listed buy price', value: rs(price) },
          { label: 'Rent credit applied', value: `-${rs(Math.min(price, m.rent))}`, color: STEP_GREEN },
          { label: 'Deposit held', value: `${rs(m.deposit)} (Refundable)` },
        ],
        total: { label: 'Balance due from renter', value: rs(Math.max(0, price - m.rent)), color: STEP_BLUE },
        rule: true,
      };
    }
    case 'inspect':
      return {
        title: 'Deposit status',
        rows: [
          { label: 'Rent settled', value: rs(m.rent) },
          held,
          ...(m.late ? [{ label: 'Late fee', value: `-${rs(m.late)}`, color: STEP_RED }] : []),
        ],
        total: { label: 'Deposit to release', value: rs(m.refund) },
        rule: true,
      };
    case 'early': {
      const unused = Math.min(days - 1, daysEarly(rental));
      const perDay = Math.round(m.rent / days);
      return {
        title: 'Early return settlement',
        rows: [
          { label: 'Days used', value: `${days - unused} of ${plural(days, 'day')}` },
          { label: `Rent for ${plural(days - unused, 'day')}`, value: rs(m.rent - perDay * unused) },
          { label: `Unused day refund`, value: rs(perDay * unused), color: STEP_GREEN },
        ],
        total: { label: 'Deposit to release', value: rs(m.refund) },
        rule: true,
      };
    }
    case 'release':
      return {
        title: 'Deposit breakdown',
        rows: [
          { label: 'Deposit held', value: rs(m.deposit) },
          ...(m.late ? [{ label: 'Late fee', value: `-${rs(m.late)}`, color: STEP_ORANGE }] : []),
          ...(m.damage ? [{ label: 'Agreed damage fee', value: `-${rs(m.damage)}`, color: STEP_ORANGE }] : []),
        ],
        total: { label: 'Deposit to return', value: rs(m.refund) },
        rule: true,
      };
    case 'completed':
      return {
        title: 'Final summary',
        rows: [
          { label: 'Total rent earned', value: `${rs(m.rent)} (Settled)`, color: STEP_GREEN },
          ...(m.late ? [{ label: 'Late fee', value: rs(m.late) }] : []),
          ...(m.damage ? [{ label: 'Damage fee', value: rs(m.damage) }] : []),
          { label: 'Deposit refunded', value: rs(m.refund) },
        ],
        total: { label: 'Status', value: 'Closed', color: STEP_GREEN },
        rule: true,
      };
    case 'sold': {
      const price = (rental.listing?.salePrice ?? 0) * units;
      const credit = rental.rentToOwnCreditApplied;
      return {
        title: 'Sale',
        rows: [
          { label: 'Sale price', value: rs(price) },
          { label: 'Rent credit applied', value: `-${rs(credit)}`, color: STEP_GREEN },
        ],
        total: { label: 'Balance received', value: rs(Math.max(0, price - credit)) },
        rule: true,
      };
    }
    case 'declined':
    case 'cancelled':
      return {
        title: 'Request details',
        rows: [
          { label: 'Dates', value: `${dateRange(rental)} (${plural(days, 'day')})` },
          ...(notes.declineReason ? [{ label: 'Reason', value: notes.declineReason }] : []),
        ],
        total: { label: 'Amount collected', value: rs(0) },
        rule: true,
      };
  }
}

export function OwnerRental({ rental }: { rental: Rental }) {
  const edges = useEdges();
  const { user } = useAuthContext();
  const update = useUpdateRental();
  const { showToast } = useToast();
  const stage = ownerStage(rental);
  const [sheet, setSheet] = useState<'code' | 'damage' | 'decline' | null>(null);
  const [asking, setAsking] = useState<'return' | 'release' | 'sell' | null>(null);
  const [rating, setRating] = useState<Rental | null>(null);
  const [code, setCode] = useState('');
  const [fee, setFee] = useState(String((rental.listing?.damageFeeFixed ?? 0) / 100 || ''));
  const [damageNote, setDamageNote] = useState('');

  const gear = rental.listing?.gearItem;
  const notes = notesOf(rental);
  const money = ownerMoney(rental);
  const units = rental.quantity ?? 1;
  const days = rentalDays(rental);
  const name = rental.renter?.fullName ?? 'Renter';
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
  const verified = rental.renter?.verificationStatus === 'verified';
  const chip = STAGE_CHIPS[stage];
  const card = summary(rental, stage);
  const review = stage === 'review' || stage === 'countered';
  const area = rental.listing?.pickupArea?.split(',')[0];

  const noted = (more: RentalNotes): Record<string, unknown> => ({ ...notes, ...more });
  const change = (inputs: UpdateRentalInput[], said: string) => {
    void (async () => {
      try {
        for (const input of inputs) await update.mutateAsync({ id: rental.id, input });
        showToast(said, 'success');
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Could not update the rental', 'error');
      }
    })();
  };

  const accept = () => {
    const offer = offerPerDay(rental);
    const agreed = isMockDataEnabled() && offer !== null && offer !== rental.listing?.dailyPrice;
    change([{ status: 'confirmed', ...(agreed ? { rentalCharge: offer * days * units } : {}) }], 'Request accepted');
  };
  /** A returned item is checked first, then the deposit goes back. */
  const release = () =>
    change(
      stage === 'release'
        ? [{ status: 'completed' }]
        : [{ status: 'checked', acceptedTermsSnapshot: noted({ damageFee: 0 }) }, { status: 'completed' }],
      'Rental completed',
    );

  const message: Action = { label: 'Message', kind: 'outline', onPress: () => router.push(ROUTES.CHAT(rental.id)) };
  const decline: Action = { label: 'Decline', kind: 'outline', onPress: () => setSheet('decline') };
  const report: Action = { label: 'Report damage', kind: 'outline', onPress: () => setSheet('damage') };
  const listing: Action = { label: 'View listing', kind: 'primary', onPress: () => router.push(ROUTES.LISTING(rental.listingId)) };
  const returned = (label: string): Action => ({ label, kind: 'primary', onPress: () => setAsking('return') });
  const releasing = (label: string): Action => ({ label, kind: 'primary', onPress: () => setAsking('release') });

  const bar: Record<OwnerStage, Action[]> = {
    review: [decline, { label: 'Accept request', kind: 'primary', onPress: accept }],
    countered: [
      decline,
      { label: 'Withdraw offer', kind: 'primary', onPress: () => change([{ acceptedTermsSnapshot: noted({ counterOfferPerDay: undefined }) }], 'Offer withdrawn') },
    ],
    handover: [message, { label: 'Enter code', kind: 'primary', onPress: () => setSheet('code') }],
    out: [message, returned('Mark returned')],
    dueToday: [message, returned('Mark returned')],
    overdue: [message, returned('Log return')],
    extension: [
      { label: 'Decline', kind: 'outline', onPress: () => change([{ acceptedTermsSnapshot: noted({ extendDays: undefined }) }], 'Extension declined') },
      {
        label: 'Approve extension',
        kind: 'primary',
        onPress: () => {
          const extra = notes.extendDays ?? 0;
          const due = addDays(rental.dueDate ?? rental.endDate, extra);
          change(
            [{ endDate: due, dueDate: due, rentalCharge: rental.rentalCharge + extensionCost(rental, extra), acceptedTermsSnapshot: noted({ extendDays: undefined }) }],
            'Extension approved',
          );
        },
      },
    ],
    buy: [
      { label: 'Decline', kind: 'outline', onPress: () => change([{ acceptedTermsSnapshot: noted({ buyRequested: false }) }], 'Buy request declined') },
      { label: 'Accept & mark sold', kind: 'primary', onPress: () => setAsking('sell') },
    ],
    inspect: [report, releasing('Release deposit')],
    early: [report, releasing('Release deposit')],
    release: [message, releasing('Confirm release')],
    completed: [
      { label: 'Rate renter', kind: 'outline', onPress: () => setRating(rental) },
      { label: 'View receipt', kind: 'primary', onPress: () => showToast("The receipt isn't available in the app yet.", 'info') },
    ],
    declined: [listing],
    cancelled: [listing],
    sold: [message, listing],
  };

  return (
    <View style={[s.screen, { paddingTop: edges.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <PageHeader title={review ? 'Rental request' : 'Rental details'} fallback="/rentals" />

        <Pressable feel="card" style={s.item} onPress={() => router.push(ROUTES.OWNER.EDIT_LISTING(rental.listingId))} accessibilityRole="button" accessibilityLabel="Edit item">
          <Thumb size="detail" uri={rental.listing?.images?.[0]?.storagePath} />
          <View style={{ flex: 1, gap: z(3) }}>
            <Text style={s.itemName} numberOfLines={1}>{gear?.name ?? 'Equipment'}</Text>
            <Text style={s.sub} numberOfLines={1}>
              {(review
                ? [gear ? `Grade ${gear.condition.toUpperCase()}` : '', `${plural(units, 'unit')} requested`, area]
                : [plural(units, 'unit'), dateRange(rental), area]
              )
                .filter(Boolean)
                .join(' · ')}
            </Text>
          </View>
          <Icon name="chevronRight" box={14} color={ink} />
        </Pressable>

        <View style={s.renter}>
          <Pressable feel="card" style={s.who} onPress={() => router.push(ROUTES.PROFILE(rental.renterId))} accessibilityRole="button" accessibilityLabel={`View ${name}`}>
            <View style={s.avatar}>
              <Text style={s.initials}>{initials}</Text>
            </View>
            <View style={{ flex: 1, gap: z(2) }}>
              <View style={s.nameRow}>
                <Text style={s.name} numberOfLines={1}>{name}</Text>
                {verified ? <Icon name="verified" box={14} color={STEP_BLUE} /> : null}
              </View>
              <Text style={s.sub} numberOfLines={1}>
                {[
                  rental.renter?.ratingCount ? `${(rental.renter.ratingAverage ?? 0).toFixed(1)} ★ (${plural(rental.renter.ratingCount, 'review')})` : 'No reviews yet',
                  verified ? 'Verified ID' : 'Not verified',
                ].join(' · ')}
              </Text>
            </View>
          </Pressable>
          <Pressable feel="icon" style={s.chat} onPress={() => router.push(ROUTES.CHAT(rental.id))} accessibilityRole="button" accessibilityLabel={`Chat with ${name}`}>
            <Icon name="message" box={18} color={ink} />
          </Pressable>
        </View>

        {review ? null : (
          <View style={[s.card, { padding: z(16), gap: z(14) }]}>
            <Text style={[s.chip, { color: CHIP[chip.tone].fg, backgroundColor: CHIP[chip.tone].bg }]}>{chip.label}</Text>
            <Text style={s.headline}>{headline(rental, stage)}</Text>
            {stage === 'release' && notes.damageNote ? <Text style={s.sub}>{notes.damageNote}</Text> : null}
            <Timeline steps={steps(rental, stage)} />
          </View>
        )}

        <View style={[s.card, { paddingVertical: z(16), gap: z(12) }]}>
          <Text style={[s.heading, s.inset]}>{card.title}</Text>
          {card.rows.map((row) => (
            <View key={row.label} style={[s.spread, s.inset]}>
              <Text style={s.rowLabel}>{row.label}</Text>
              <Text style={[s.rowValue, row.color ? { color: row.color } : null]}>{row.value}</Text>
            </View>
          ))}
          {card.total ? (
            <>
              {card.rule ? <View style={s.rule} /> : null}
              <View style={[s.spread, s.inset]}>
                <Text style={s.totalLabel}>{card.total.label}</Text>
                <Text style={[s.total, card.total.color ? { color: card.total.color } : null]}>{card.total.value}</Text>
              </View>
            </>
          ) : null}
        </View>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: Math.max(edges.bottom, z(32)) }]}>
        <View style={s.barRow}>
          {bar[stage].map((action) => (
            <ActionButton key={action.label} height={48} {...action} />
          ))}
        </View>
      </View>

      <Sheet visible={sheet !== null} onClose={() => setSheet(null)}>
        <View style={[s.sheet, { paddingBottom: Math.max(edges.bottom, z(24)) }]}>
          <View style={s.grabber} />
          {sheet === 'code' ? (
            <>
              <Text style={s.headline}>Enter the renter’s code</Text>
              <Text style={s.sub}>Check their CNIC, collect the rent and deposit, then type the code on their phone.</Text>
              <TextInput value={code} onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="0000" placeholderTextColor={ob.placeholder} accessibilityLabel="Pickup code" style={[s.input, s.code]} />
              {isMockDataEnabled() ? <Text style={s.sub}>{`Sample data: the code is ${pickupCode(rental)}.`}</Text> : null}
              <View style={s.barRow}>
                <ActionButton
                  height={48}
                  kind="primary"
                  label="Hand over item"
                  onPress={() => {
                    if (code !== pickupCode(rental)) return showToast('That code does not match', 'error');
                    setSheet(null);
                    change([{ status: 'active' }], 'Handed over');
                  }}
                />
              </View>
            </>
          ) : sheet === 'damage' ? (
            <>
              <Text style={s.headline}>Report damage</Text>
              <TextInput value={damageNote} onChangeText={setDamageNote} multiline placeholder="What is damaged?" placeholderTextColor={ob.placeholder} accessibilityLabel="What is damaged?" style={[s.input, s.area]} />
              <Money label="Damage fee" value={fee} onChange={setFee} tall />
              <View style={s.barRow}>
                <ActionButton
                  height={48}
                  kind="primary"
                  label="Record damage"
                  onPress={() => {
                    if (!damageNote.trim()) return showToast('Say what is damaged', 'info');
                    setSheet(null);
                    change([{ status: 'checked', acceptedTermsSnapshot: noted({ damageFee: Number(fee || 0) * 100, damageNote: damageNote.trim() }) }], 'Damage recorded');
                  }}
                />
              </View>
            </>
          ) : (
            <>
              <Text style={s.headline}>Why are you declining?</Text>
              {DECLINE_REASONS.map((reason) => (
                <Pressable
                  key={reason}
                  feel="row"
                  style={s.reason}
                  onPress={() => {
                    setSheet(null);
                    change([{ status: 'cancelled', acceptedTermsSnapshot: noted({ declineReason: reason, declinedByShop: true }) }], 'Request declined');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={reason}
                >
                  <Text style={s.reasonText}>{reason}</Text>
                  <Icon name="chevronRight" box={14} color={slate} />
                </Pressable>
              ))}
            </>
          )}
        </View>
      </Sheet>

      <AlpineDialog
        visible={asking !== null}
        title={asking === 'release' ? 'Release the deposit?' : asking === 'sell' ? 'Mark as sold?' : 'Is the item back?'}
        message={
          asking === 'release'
            ? `Confirm once you have given ${rs(money.refund)} back to ${name}. This completes the rental.`
            : asking === 'sell'
              ? `Confirm once ${name} has paid the balance.`
              : money.late
                ? `A late fee of ${rs(money.late)} will be recorded. Next you check its condition.`
                : 'Next you check its condition with the renter.'
        }
        confirmLabel={asking === 'release' ? 'Released' : asking === 'sell' ? 'Mark sold' : 'Yes, it is back'}
        onCancel={() => setAsking(null)}
        onConfirm={() => {
          const was = asking;
          setAsking(null);
          if (was === 'release') return release();
          if (was === 'sell') {
            const price = (rental.listing?.salePrice ?? 0) * units;
            return change(
              [{ status: 'converted_to_purchase', rentToOwnCreditApplied: Math.min(price, money.rent), convertedToPurchaseAt: new Date().toISOString(), acceptedTermsSnapshot: noted({ buyRequested: false }) }],
              'Marked as sold',
            );
          }
          change(
            [{ status: 'returned', acceptedTermsSnapshot: noted({ lateFee: money.late, returnedAt: new Date().toISOString(), buyRequested: false, extendDays: undefined }) }],
            'Marked as returned',
          );
        }}
      />

      <RateSheet rental={rating} userId={user?.id ?? ''} onClose={() => setRating(null)} />
    </View>
  );
}

const card = { borderRadius: 16, borderWidth: 1, borderColor: line, backgroundColor: '#FFFFFF', boxShadow: '0px 1px 3px rgba(11,15,23,0.04)' } as const;

const s = createStyles({
  screen: { flex: 1, backgroundColor: page },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16, gap: 16 },
  card,
  item: { ...card, flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  itemName: { fontFamily: font.bold, fontSize: 15, color: ink },
  sub: { fontFamily: font.regular, fontSize: 12, color: slate },
  renter: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: line, backgroundColor: '#FFFFFF' },
  who: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F3F4F6', borderWidth: 1, borderColor: line },
  initials: { fontFamily: font.bold, fontSize: 14, color: ink },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 14, color: ink },
  chat: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.82)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', boxShadow: '0px 2px 8px rgba(17,17,19,0.05)' },
  chip: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden', fontFamily: font.semiBold, fontSize: 12 },
  headline: { fontFamily: font.bold, fontSize: 16, color: ink },
  inset: { paddingHorizontal: 16 },
  heading: { fontFamily: font.semiBold, fontSize: 14, color: ink },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowLabel: { fontFamily: font.regular, fontSize: 13, color: slate },
  rowValue: { flexShrink: 1, fontFamily: font.medium, fontSize: 13, color: ink, textAlign: 'right' },
  rule: { height: 1, backgroundColor: '#F1F5F9' },
  totalLabel: { flexShrink: 1, fontFamily: font.bold, fontSize: 14, color: ink },
  total: { flexShrink: 1, fontFamily: font.bold, fontSize: 15, color: ink, textAlign: 'right' },
  bar: { paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: line, backgroundColor: '#FFFFFF' },
  barRow: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 520, alignSelf: 'center' },
  sheet: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingTop: 10, paddingHorizontal: 20, gap: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#FFFFFF' },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 999, backgroundColor: '#D1D1D6' },
  input: { paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: line, fontFamily: font.regular, fontSize: 14, color: ink },
  area: { minHeight: 84, textAlignVertical: 'top' },
  code: { textAlign: 'center', fontFamily: font.bold, fontSize: 22, letterSpacing: 8 },
  reason: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, borderBottomWidth: 1, borderBottomColor: '#F0F0F3' },
  reasonText: { flex: 1, fontFamily: font.medium, fontSize: 14, color: ink },
});
