/** One rental as the shop sees it, from the request to the deposit going back. */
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
import { Timeline } from '../rentals/Timeline';
import { ActionButton, Chip, Thumb, ink, line, muted, tint, type Action } from '../rentals/ui';
import { dateRange, daysLate, notesOf, offerPerDay, pickupCode, rentalDays, shortDate, unitsNote, type RentalNotes } from '../rentals/view';
import { ownerMoney, ownerStage, STAGE_CHIPS, type OwnerStage } from './stages';
import { useUpdateRental } from '../../hooks/useRentals';
import { useToast } from '../../providers/ToastProvider';
import { ROUTES } from '../../constants/routes';
import { isMockDataEnabled } from '../../constants/env';
import { useEdges } from '../../theme/edges';
import { createStyles, z } from '../../theme/scale';
import { shadows } from '../../theme/figma';
import type { Rental, UpdateRentalInput } from '../../types/rental';

const STEPS = ['Request', 'Accepted', 'Pickup', 'Returned', 'Complete'];
/** The step in progress at each stage; finished rentals that stopped early show none. */
const STEP_AT: Partial<Record<OwnerStage, number>> = {
  review: 0,
  countered: 0,
  handover: 2,
  out: 3,
  dueToday: 3,
  overdue: 3,
  inspect: 4,
  release: 4,
  completed: 5,
};

const DECLINE_REASONS = ['Already booked for those dates', 'Item needs repair', 'Dates do not work for us', 'Could not verify the renter'];
const CANCEL_REASONS = ['Renter did not show up', 'Item is no longer available', 'Renter asked to cancel', 'Could not verify the renter'];

function headline(rental: Rental, stage: OwnerStage): { title: string; note: string } {
  const name = rental.renter?.fullName.split(' ')[0] ?? 'The renter';
  const due = shortDate(rental.dueDate ?? rental.endDate);
  const late = daysLate(rental);
  const notes = notesOf(rental);
  switch (stage) {
    case 'review':
      return { title: `${name} wants to rent this`, note: 'Nothing is charged until you hand the item over.' };
    case 'countered':
      return { title: `Waiting for ${name} to answer`, note: `You offered ${rs(notes.counterOfferPerDay ?? 0)}/day.` };
    case 'handover':
      return { title: `Pickup on ${shortDate(rental.startDate)}${rental.pickupWindow ? ` · ${rental.pickupWindow.replace(/^\d{4}-\d{2}-\d{2} /, '')}` : ''}`, note: 'Finish the checks below before you hand it over.' };
    case 'out':
      return { title: `Due back ${due}`, note: rental.returnWindow ? `Return window ${rental.returnWindow}.` : '' };
    case 'dueToday':
      return { title: 'Due back today', note: rental.returnWindow ? `Expected ${rental.returnWindow}.` : '' };
    case 'overdue':
      return { title: late ? `${late} day${late === 1 ? '' : 's'} overdue` : 'Overdue', note: `The late fee is ${rs(rental.lateFeePerDay ?? 0)} per day.` };
    case 'inspect':
      return { title: 'Returned · Check its condition', note: 'Look it over with the renter before they leave.' };
    case 'release':
      return { title: 'Checked · Give the deposit back', note: notes.damageNote ?? '' };
    case 'completed':
      return { title: 'Rental completed', note: '' };
    case 'declined':
      return { title: 'You declined this request', note: notes.declineReason ? `Reason: ${notes.declineReason}` : '' };
    case 'cancelled':
      return { title: 'Rental cancelled', note: notes.declineReason ? `Reason: ${notes.declineReason}` : 'Nothing was collected.' };
    case 'sold':
      return { title: 'The renter bought this item', note: 'Rent already paid came off the price.' };
  }
}

interface Row {
  label: string;
  value: string;
  color?: string;
}

function summary(rental: Rental, stage: OwnerStage): { title: string; rows: Row[]; total: Row } {
  const m = ownerMoney(rental);
  const days = rentalDays(rental);
  const period: Row = { label: 'Dates', value: `${dateRange(rental)} (${days} day${days === 1 ? '' : 's'})${unitsNote(rental)}` };
  const orange = '#C2410C';
  switch (stage) {
    case 'review':
    case 'countered': {
      const counter = notesOf(rental).counterOfferPerDay;
      return {
        title: 'Request',
        rows: [
          period,
          { label: 'Listed price', value: `${rs(rental.listing?.dailyPrice ?? 0)}/day` },
          { label: "Renter's offer", value: `${rs(offerPerDay(rental) ?? 0)}/day` },
          ...(counter ? [{ label: 'Your counter-offer', value: `${rs(counter)}/day`, color: orange }] : []),
          { label: 'Deposit', value: rs(m.deposit) },
        ],
        total: { label: 'Rent at listed price', value: rs(m.rent) },
      };
    }
    case 'handover':
      return {
        title: 'To collect at pickup',
        rows: [period, { label: 'Rent', value: rs(m.rent) }, { label: 'Refundable deposit', value: rs(m.deposit) }],
        total: { label: 'Total to collect', value: rs(m.rent + m.deposit) },
      };
    case 'out':
    case 'dueToday':
      return {
        title: 'Money',
        rows: [period, { label: 'Rent collected', value: rs(m.rent) }],
        total: { label: 'Deposit you hold', value: rs(m.deposit) },
      };
    case 'overdue':
    case 'inspect':
    case 'release':
      return {
        title: 'Deposit',
        rows: [
          period,
          { label: 'Deposit held', value: rs(m.deposit) },
          { label: 'Late fee', value: m.late ? `-${rs(m.late)}` : rs(0), color: m.late ? orange : undefined },
          { label: 'Damage fee', value: m.damage ? `-${rs(m.damage)}` : rs(0), color: m.damage ? orange : undefined },
        ],
        total: { label: 'To give back', value: rs(m.refund), color: '#059669' },
      };
    case 'completed':
      return {
        title: 'Earnings',
        rows: [
          period,
          { label: 'Rent', value: rs(m.rent) },
          ...(m.late ? [{ label: 'Late fee', value: rs(m.late) }] : []),
          ...(m.damage ? [{ label: 'Damage fee', value: rs(m.damage) }] : []),
          { label: 'Deposit returned', value: rs(m.refund) },
        ],
        total: { label: 'You earned', value: rs(m.rent + m.late + m.damage), color: '#059669' },
      };
    case 'sold': {
      const price = rental.listing?.salePrice ?? 0;
      const credit = rental.rentToOwnCreditApplied;
      return {
        title: 'Sale',
        rows: [{ label: 'Sale price', value: rs(price) }, { label: 'Rent already paid', value: `-${rs(credit)}` }],
        total: { label: 'Balance received', value: rs(Math.max(0, price - credit)), color: '#059669' },
      };
    }
    case 'declined':
    case 'cancelled':
      return { title: 'Request', rows: [period], total: { label: 'Amount collected', value: rs(0) } };
  }
}

/** A list of things to tick off before moving a rental on. */
function Checklist({ title, items, done, onToggle }: { title: string; items: string[]; done: string[]; onToggle: (item: string) => void }) {
  return (
    <View style={[s.card, { gap: z(4) }]}>
      <Text style={s.heading}>{title}</Text>
      {items.map((item) => {
        const on = done.includes(item);
        return (
          <Pressable key={item} feel="row" style={s.check} onPress={() => onToggle(item)} accessibilityRole="checkbox" accessibilityLabel={item} accessibilityState={{ checked: on }}>
            <View style={[s.box, on && s.boxOn]}>{on ? <Icon name="check" box={13} color="#FFFFFF" /> : null}</View>
            <Text style={s.checkText}>{item}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function OwnerRental({ rental }: { rental: Rental }) {
  const edges = useEdges();
  const update = useUpdateRental();
  const { showToast } = useToast();
  const stage = ownerStage(rental);
  const [done, setDone] = useState<string[]>([]);
  const [damaged, setDamaged] = useState(false);
  const [fee, setFee] = useState(String((rental.listing?.damageFeeFixed ?? 0) / 100 || ''));
  const [damageNote, setDamageNote] = useState('');
  const [sheet, setSheet] = useState<'counter' | 'decline' | 'cancel' | null>(null);
  const [counter, setCounter] = useState('');
  const [asking, setAsking] = useState<'return' | 'release' | null>(null);

  const gear = rental.listing?.gearItem;
  const notes = notesOf(rental);
  const money = ownerMoney(rental);
  const name = rental.renter?.fullName ?? 'Renter';
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
  const chip = STAGE_CHIPS[stage];
  const head = headline(rental, stage);
  const card = summary(rental, stage);

  const change = (input: UpdateRentalInput, said: string) =>
    update.mutate(
      { id: rental.id, input },
      {
        onSuccess: () => {
          setDone([]);
          showToast(said, 'success');
        },
        onError: (error) => showToast(error instanceof Error ? error.message : 'Could not update the rental', 'error'),
      },
    );
  const noted = (more: RentalNotes): Record<string, unknown> => ({ ...notes, ...more });
  const toggle = (item: string) => setDone((list) => (list.includes(item) ? list.filter((i) => i !== item) : [...list, item]));

  const handover = [
    'Saw the renter’s CNIC',
    `Pickup code matches ${pickupCode(rental)}`,
    `Collected rent ${rs(money.rent)}`,
    `Collected deposit ${rs(money.deposit)}`,
  ];
  const inspection = [
    'Turns on and works',
    ...(gear?.includedComponents?.length ? gear.includedComponents.map((part) => `${part} returned`) : ['All accessories returned']),
    'Condition checked with the renter',
  ];

  const offer = offerPerDay(rental);
  const hasOffer = isMockDataEnabled() && offer !== null && offer !== rental.listing?.dailyPrice;
  const accept = () => change({ status: 'confirmed' }, 'Request accepted');
  const acceptOffer = () =>
    change({ status: 'confirmed', rentalCharge: offer! * rentalDays(rental) * (rental.quantity ?? 1) }, 'Offer accepted');

  const message: Action = { label: 'Message', kind: 'neutral', icon: 'message', onPress: () => router.push(ROUTES.CHAT(rental.id)) };
  const listing: Action = { label: 'View listing', kind: 'primary', onPress: () => router.push(ROUTES.LISTING(rental.listingId)) };
  const returned: Action = { label: 'Mark returned', kind: 'primary', onPress: () => setAsking('return') };
  const bar: Record<OwnerStage, Action[]> = {
    review: [
      { label: 'Decline', kind: 'neutral', onPress: () => setSheet('decline') },
      { label: 'Accept request', kind: 'primary', onPress: accept },
    ],
    countered: [
      { label: 'Decline', kind: 'neutral', onPress: () => setSheet('decline') },
      { label: 'Withdraw offer', kind: 'outline', onPress: () => change({ acceptedTermsSnapshot: noted({ counterOfferPerDay: undefined }) }, 'Offer withdrawn') },
    ],
    handover: [
      { label: 'Cancel rental', kind: 'neutral', onPress: () => setSheet('cancel') },
      {
        label: 'Hand over',
        kind: 'primary',
        onPress: () => (done.length < handover.length ? showToast('Tick all the pickup checks first', 'info') : change({ status: 'active' }, 'Handed over')),
      },
    ],
    out: [message, returned],
    dueToday: [message, returned],
    overdue: [message, returned],
    inspect: [
      message,
      {
        label: damaged ? 'Record damage' : 'Pass check',
        kind: 'primary',
        onPress: () => {
          if (done.length < inspection.length && !damaged) return showToast('Tick every check, or record the damage', 'info');
          if (damaged && !damageNote.trim()) return showToast('Say what is damaged', 'info');
          change(
            {
              status: 'checked',
              acceptedTermsSnapshot: noted(damaged ? { damageFee: Number(fee || 0) * 100, damageNote: damageNote.trim() } : { damageFee: 0 }),
            },
            damaged ? 'Damage recorded' : 'Condition passed',
          );
        },
      },
    ],
    release: [message, { label: 'Release deposit', kind: 'primary', onPress: () => setAsking('release') }],
    completed: [message, listing],
    declined: [listing],
    cancelled: [listing],
    sold: [message, listing],
  };

  const step = STEP_AT[stage];

  return (
    <View style={[s.screen, { paddingTop: edges.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <PageHeader title={stage === 'review' || stage === 'countered' ? 'Rental request' : 'Manage rental'} fallback="/rentals" />

        <View style={s.item}>
          <Thumb size="detail" uri={rental.listing?.images?.[0]?.storagePath} />
          <View style={{ flex: 1, gap: z(4) }}>
            <Text style={s.name} numberOfLines={1}>{gear?.name ?? 'Equipment'}</Text>
            <Text style={s.sub} numberOfLines={1}>
              {[`${rental.quantity ?? 1} unit${(rental.quantity ?? 1) > 1 ? 's' : ''}`, gear ? `Grade ${gear.condition.toUpperCase()}` : ''].filter(Boolean).join(' · ')}
            </Text>
          </View>
          <Pressable style={s.round} onPress={() => router.push(ROUTES.OWNER.EDIT_LISTING(rental.listingId))} accessibilityRole="button" accessibilityLabel="Edit item">
            <Text style={s.edit}>Edit</Text>
          </Pressable>
        </View>

        <Pressable feel="card" style={s.item} onPress={() => router.push(ROUTES.PROFILE(rental.renterId))} accessibilityRole="button" accessibilityLabel={`View ${name}`}>
          <View style={s.avatar}>
            <Text style={s.initials}>{initials}</Text>
          </View>
          <View style={{ flex: 1, gap: z(3) }}>
            <Text style={s.name} numberOfLines={1}>{name}</Text>
            <Text style={s.sub} numberOfLines={1}>
              {[
                rental.renter?.verificationStatus === 'verified' ? 'Verified' : 'Not verified',
                rental.renter?.ratingCount ? `${(rental.renter.ratingAverage ?? 0).toFixed(1)} ★ (${rental.renter.ratingCount})` : 'No reviews yet',
              ].join(' · ')}
            </Text>
          </View>
          <Icon name="chevronRight" box={15} color={ink} />
        </Pressable>

        <View style={[s.card, { gap: z(14) }]}>
          <View style={s.spread}>
            <Chip {...chip} />
            <Text style={s.sub}>{`Requested ${shortDate(rental.createdAt)}`}</Text>
          </View>
          <Text style={s.headline}>{head.title}</Text>
          {head.note ? (
            <View style={s.well}>
              <Text style={s.sub}>{head.note}</Text>
            </View>
          ) : null}
          {(stage === 'review' || stage === 'countered') && rental.intendedUse ? (
            <Text style={s.sub}>{`Needed for: ${rental.intendedUse.replace(/\.? ?Price offer:.*$/, '')}`}</Text>
          ) : null}
          {step !== undefined ? <Timeline steps={STEPS} current={step} /> : null}
        </View>

        {stage === 'handover' ? <Checklist title="Pickup checks" items={handover} done={done} onToggle={toggle} /> : null}

        {stage === 'inspect' ? (
          <>
            <Checklist title="Return checks" items={inspection} done={done} onToggle={toggle} />
            <View style={[s.card, { gap: z(10) }]}>
              <Pressable feel="row" style={s.check} onPress={() => setDamaged((v) => !v)} accessibilityRole="checkbox" accessibilityLabel="There is new damage" accessibilityState={{ checked: damaged }}>
                <View style={[s.box, damaged && s.boxOn]}>{damaged ? <Icon name="check" box={13} color="#FFFFFF" /> : null}</View>
                <Text style={s.checkText}>There is new damage</Text>
              </Pressable>
              {damaged ? (
                <>
                  <TextInput value={damageNote} onChangeText={setDamageNote} multiline placeholder="What is damaged?" placeholderTextColor={ob.placeholder} accessibilityLabel="What is damaged?" style={s.input} />
                  <Money label="Damage fee" value={fee} onChange={setFee} />
                </>
              ) : null}
            </View>
          </>
        ) : null}

        <View style={[s.card, { gap: z(12) }]}>
          <Text style={s.heading}>{card.title}</Text>
          {card.rows.map((row) => (
            <View key={row.label} style={s.spread}>
              <Text style={s.rowLabel}>{row.label}</Text>
              <Text style={[s.rowValue, row.color ? { color: row.color } : null]}>{row.value}</Text>
            </View>
          ))}
          <View style={s.rule} />
          <View style={s.spread}>
            <Text style={s.heading}>{card.total.label}</Text>
            <Text style={[s.total, card.total.color ? { color: card.total.color } : null]}>{card.total.value}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: Math.max(edges.bottom, z(32)) }]}>
        {stage === 'review' ? (
          <View style={s.barRow}>
            {hasOffer ? <ActionButton height={44} kind="tinted" label={`Accept ${rs(offer!)}/day`} onPress={acceptOffer} /> : null}
            <ActionButton height={44} kind="outline" label="Counter-offer" onPress={() => setSheet('counter')} />
          </View>
        ) : null}
        <View style={s.barRow}>
          {bar[stage].map((action) => (
            <ActionButton key={action.label} height={44} {...action} />
          ))}
        </View>
      </View>

      <Sheet visible={sheet !== null} onClose={() => setSheet(null)}>
        <View style={[s.sheet, { paddingBottom: edges.bottom }]}>
          <View style={s.grabber} />
          {sheet === 'counter' ? (
            <>
              <Text style={s.headline}>Offer a different price</Text>
              <Text style={s.sub}>{`Listed at ${rs(rental.listing?.dailyPrice ?? 0)}/day`}</Text>
              <Money label="Your price per day" value={counter} onChange={setCounter} suffix="/day" tall />
              <View style={s.barRow}>
                <ActionButton
                  height={48}
                  kind="primary"
                  label="Send counter-offer"
                  onPress={() => {
                    if (!Number(counter)) return showToast('Enter a price', 'info');
                    setSheet(null);
                    change({ acceptedTermsSnapshot: noted({ counterOfferPerDay: Number(counter) * 100 }) }, 'Counter-offer sent');
                  }}
                />
              </View>
            </>
          ) : (
            <>
              <Text style={s.headline}>{sheet === 'cancel' ? 'Why are you cancelling?' : 'Why are you declining?'}</Text>
              {(sheet === 'cancel' ? CANCEL_REASONS : DECLINE_REASONS).map((reason) => (
                <Pressable
                  key={reason}
                  feel="row"
                  style={s.reason}
                  onPress={() => {
                    const declining = sheet === 'decline';
                    setSheet(null);
                    change(
                      { status: 'cancelled', acceptedTermsSnapshot: noted({ declineReason: reason, declinedByShop: declining }) },
                      declining ? 'Request declined' : 'Rental cancelled',
                    );
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={reason}
                >
                  <Text style={s.checkText}>{reason}</Text>
                  <Icon name="chevronRight" box={14} color={muted} />
                </Pressable>
              ))}
            </>
          )}
        </View>
      </Sheet>

      <AlpineDialog
        visible={asking !== null}
        title={asking === 'release' ? 'Release the deposit?' : 'Is the item back?'}
        message={
          asking === 'release'
            ? `Confirm once you have given ${rs(money.refund)} back to ${name}. This completes the rental.`
            : money.late
              ? `A late fee of ${rs(money.late)} will be recorded. Next you check its condition.`
              : 'Next you check its condition with the renter.'
        }
        confirmLabel={asking === 'release' ? 'Released' : 'Yes, it is back'}
        onCancel={() => setAsking(null)}
        onConfirm={() => {
          const was = asking;
          setAsking(null);
          if (was === 'release') change({ status: 'completed' }, 'Rental completed');
          else change({ status: 'returned', acceptedTermsSnapshot: noted({ lateFee: money.late }) }, 'Marked as returned');
        }}
      />
    </View>
  );
}

const s = createStyles({
  screen: { flex: 1, backgroundColor: page },
  content: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, paddingBottom: 16, gap: 14 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderRadius: 16, borderWidth: 1, borderColor: line, backgroundColor: '#FFFFFF', ...shadows.soft },
  name: { fontFamily: font.bold, fontSize: 16, color: ink },
  sub: { fontFamily: font.regular, fontSize: 12.5, color: muted },
  round: { paddingHorizontal: 14, height: 30, borderRadius: 15, justifyContent: 'center', backgroundColor: tint },
  edit: { fontFamily: font.semiBold, fontSize: 12.5, color: ink },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', backgroundColor: '#EFF6FF' },
  initials: { fontFamily: font.bold, fontSize: 16, color: '#1D4ED8' },
  card: { padding: 16, borderRadius: 16, backgroundColor: '#FFFFFF', ...shadows.panel },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headline: { fontFamily: font.bold, fontSize: 16.5, color: ink },
  well: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: tint },
  heading: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 14, color: ink },
  rowLabel: { fontFamily: font.regular, fontSize: 13, color: muted },
  rowValue: { flexShrink: 1, fontFamily: font.semiBold, fontSize: 13, color: ink, textAlign: 'right' },
  rule: { height: 1, backgroundColor: line },
  total: { fontFamily: font.bold, fontSize: 15, color: ink },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 1.5, borderColor: '#CBD5E1', alignItems: 'center', justifyContent: 'center' },
  boxOn: { borderColor: '#1D4ED8', backgroundColor: '#1D4ED8' },
  checkText: { flex: 1, fontFamily: font.medium, fontSize: 14, color: ink },
  input: { minHeight: 80, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 14, borderWidth: 1, borderColor: line, textAlignVertical: 'top', fontFamily: font.regular, fontSize: 14, color: ink },
  bar: { gap: 10, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: line, backgroundColor: '#FFFFFF' },
  barRow: { flexDirection: 'row', gap: 10, width: '100%', maxWidth: 520, alignSelf: 'center' },
  sheet: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingTop: 10, paddingHorizontal: 20, gap: 12, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: '#FFFFFF' },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 999, backgroundColor: '#D1D1D6' },
  reason: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, borderBottomWidth: 1, borderBottomColor: '#F0F0F3' },
});
