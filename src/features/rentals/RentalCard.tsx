/** One rental on the Rentals tab: status, item, two facts and the actions that fit. */
import React from 'react';
import { Text, View } from 'react-native';
import { Tap as Pressable } from '../../components/motion';
import { Icon } from '../market/Icon';
import { rs } from '../market/ui';
import { font } from '../onboarding/ui';
import { createStyles, z } from '../../theme/scale';
import type { Rental } from '../../types/rental';
import { ActionButton, Chip, Thumb, ink, line, muted, tint, type Action } from './ui';
import { chipOf, clockOf, dateRange, notesOf, offerPerDay, phaseOf, pickupCode, shortDate } from './view';
import type { useRentalActions } from './actions';
import { colors } from '../../theme/colors';
import { elevation } from '../../theme/elevation';

/** "Rs. 30k" where the card has no room for the zeroes. */
const brief = (minor: number) => {
  const rupees = Math.round(minor / 100);
  return rupees >= 1000 && rupees % 1000 === 0 ? `Rs. ${rupees / 1000}k` : rs(minor);
};

interface Fact {
  label: string;
  value: string;
  color?: string;
}

function content(rental: Rental, act: ReturnType<typeof useRentalActions>, rate: () => void) {
  const total = rental.rentalCharge + rental.fees;
  const message: Action = { label: 'Message', kind: 'outline', icon: 'message', onPress: () => act.chat(rental) };
  const listed = rental.listing?.dailyPrice ?? 0;
  const counter = notesOf(rental).counterOfferPerDay ?? 0;

  switch (phaseOf(rental)) {
    case 'pending':
      return {
        facts: [
          { label: 'Rental dates', value: dateRange(rental) },
          { label: 'Your offer', value: `${rs(offerPerDay(rental) ?? listed)}/day` },
        ],
        actions: [{ label: 'Cancel', kind: 'neutral', onPress: () => act.askCancel(rental) }, message] as Action[],
      };
    case 'counter':
      return {
        facts: [
          { label: 'Shop counter-offer', value: `${rs(counter)}/day`, color: colors.warning },
          { label: `Dates (listed ${rs(listed)})`, value: dateRange(rental) },
        ],
        actions: [
          { label: 'Decline', kind: 'neutral', onPress: () => act.askCancel(rental) },
          { label: 'Accept offer', kind: 'outline', onPress: () => act.chat(rental) },
        ] as Action[],
      };
    case 'confirmed':
      return {
        facts: [
          { label: 'Pickup code', value: `${pickupCode(rental)} · Show at shop`, color: colors.accent },
          { label: `Incl. ${brief(rental.depositHold)} deposit`, value: `${rs(total + rental.depositHold)} total` },
        ],
        actions: [
          { label: 'Directions', kind: 'neutral', icon: 'location', onPress: () => act.directions(rental) },
          message,
        ] as Action[],
      };
    case 'out':
    case 'overdue':
      return {
        facts: [
          { label: 'Return due', value: [shortDate(rental.dueDate ?? rental.endDate), clockOf(rental.returnWindow, 'end')].filter(Boolean).join(' · ') },
          { label: 'Paid · Deposit held', value: `${rs(total)} · ${brief(rental.depositHold)}` },
        ],
        actions: [
          { label: 'Extend', kind: 'neutral', onPress: () => act.extend(rental) },
          rental.listing?.salePrice
            ? { label: 'Buy instead', kind: 'outline', onPress: () => act.soon('Buying instead') }
            : message,
        ] as Action[],
      };
    case 'returned':
    case 'checked':
      return {
        facts: [
          { label: 'Rental period', value: dateRange(rental) },
          { label: 'Deposit held', value: rs(rental.depositHold) },
        ],
        actions: [message],
      };
    case 'completed':
      return {
        facts: [
          { label: 'Rental period', value: dateRange(rental) },
          { label: 'Deposit status', value: `${rs(rental.depositHold)} returned` },
        ],
        actions: [
          { label: 'Share review', kind: 'soft', icon: 'starFill', onPress: rate },
          { label: 'Rent again', kind: 'tinted', onPress: () => act.listing(rental) },
        ] as Action[],
      };
    case 'bought':
      return {
        facts: [
          { label: 'Purchased', value: `${shortDate(rental.convertedToPurchaseAt ?? rental.updatedAt)} · Rent credit` },
          {
            label: 'Final price paid',
            value: rs(Math.max(0, (rental.listing?.salePrice ?? 0) - rental.rentToOwnCreditApplied)),
          },
        ],
        actions: [{ label: 'View Receipt', kind: 'tinted', onPress: () => act.soon('The receipt') }] as Action[],
      };
    case 'declined':
    case 'cancelled':
      return {
        facts: [
          { label: 'Requested dates', value: dateRange(rental) },
          { label: 'Amount charged', value: rs(0) },
        ],
        actions: [{ label: 'Rent again', kind: 'tinted', onPress: () => act.listing(rental) }] as Action[],
      };
  }
}

export function RentalCard({
  rental,
  act,
  onRate,
}: {
  rental: Rental;
  act: ReturnType<typeof useRentalActions>;
  onRate: (rental: Rental) => void;
}) {
  const { facts, actions } = content(rental, act, () => onRate(rental)) as { facts: Fact[]; actions: Action[] };
  const name = rental.listing?.gearItem?.name ?? 'Equipment';
  const chip = chipOf(rental);

  return (
    <View style={s.card}>
      <View style={s.top}>
        <Chip {...chip} />
        <Pressable feel="link"
          onPress={() => act.open(rental)}
          style={s.more}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`View details of ${name}`}
        >
          <Text style={s.moreText}>View details</Text>
          <Icon name="chevronRight" box={14} color={muted} />
        </Pressable>
      </View>
      <Pressable feel="card" style={s.item} onPress={() => act.open(rental)}>
        <Thumb uri={rental.listing?.images?.[0]?.storagePath} />
        <View style={{ flex: 1, gap: z(4) }}>
          <Text style={s.name} numberOfLines={1}>
            {name}
          </Text>
          <View style={s.shop}>
            <Icon name="shop" box={13} color={muted} />
            <Text style={s.shopText} numberOfLines={1}>
              {[rental.owner?.fullName, rental.listing?.pickupArea].filter(Boolean).join(' · ')}
            </Text>
          </View>
        </View>
      </Pressable>
      <View style={s.split}>
        {facts.map((fact, i) => (
          <React.Fragment key={fact.label}>
            {i ? <View style={s.divider} /> : null}
            <View style={s.column}>
              <Text style={s.factLabel} numberOfLines={1}>
                {fact.label}
              </Text>
              <Text style={[s.factValue, fact.color ? { color: fact.color } : null]} numberOfLines={1} adjustsFontSizeToFit>
                {fact.value}
              </Text>
            </View>
          </React.Fragment>
        ))}
      </View>
      <View style={s.actions}>
        {actions.map((action) => (
          <ActionButton key={action.label} {...action} />
        ))}
      </View>
    </View>
  );
}

const s = createStyles({
  card: {
    padding: 14,
    gap: 12,
    borderRadius: 18,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: line,
  },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  moreText: { fontFamily: font.medium, fontSize: 12, color: muted },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontFamily: font.bold, fontSize: 16, color: ink },
  shop: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  shopText: { flex: 1, fontFamily: font.regular, fontSize: 12.5, color: muted },
  split: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: tint,
  },
  column: { flex: 1, minWidth: 0, gap: 2 },
  divider: { width: 1, height: 30, backgroundColor: line },
  factLabel: { fontFamily: font.medium, fontSize: 11, color: muted },
  factValue: { fontFamily: font.bold, fontSize: 13.5, color: ink },
  actions: { flexDirection: 'row', gap: 10 },
});
