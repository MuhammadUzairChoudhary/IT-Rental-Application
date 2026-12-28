/** Where a rental stands from the owner's side, and the money that goes with it. */
import type { Rental } from '../../types/rental';
import { daysBetween, daysLate, notesOf, phaseOf, toDate, type Tone } from '../rentals/view';

export type OwnerStage =
  | 'review'
  | 'countered'
  | 'handover'
  | 'out'
  | 'dueToday'
  | 'overdue'
  | 'inspect'
  | 'release'
  | 'completed'
  | 'declined'
  | 'cancelled'
  | 'sold';

export function ownerStage(rental: Rental, now = new Date()): OwnerStage {
  switch (phaseOf(rental, now)) {
    case 'pending':
      return 'review';
    case 'counter':
      return 'countered';
    case 'confirmed':
      return 'handover';
    case 'out':
      return daysBetween(now, toDate(rental.dueDate ?? rental.endDate)) === 0 ? 'dueToday' : 'out';
    case 'overdue':
      return 'overdue';
    case 'returned':
      return 'inspect';
    case 'checked':
      return 'release';
    case 'completed':
      return 'completed';
    case 'declined':
      return 'declined';
    case 'cancelled':
      return 'cancelled';
    case 'bought':
      return 'sold';
  }
}

export const STAGE_CHIPS: Record<OwnerStage, { label: string; tone: Tone }> = {
  review: { label: 'New request', tone: 'blue' },
  countered: { label: 'Counter-offer sent', tone: 'orange' },
  handover: { label: 'Ready to hand over', tone: 'blue' },
  out: { label: 'With renter', tone: 'green' },
  dueToday: { label: 'Due back today', tone: 'orange' },
  overdue: { label: 'Overdue', tone: 'red' },
  inspect: { label: 'Check the item', tone: 'orange' },
  release: { label: 'Release deposit', tone: 'blue' },
  completed: { label: 'Completed', tone: 'green' },
  declined: { label: 'Declined', tone: 'red' },
  cancelled: { label: 'Cancelled', tone: 'grey' },
  sold: { label: 'Sold', tone: 'blue' },
};

/** What the list's main button says. */
export const STAGE_ACTIONS: Record<OwnerStage, string> = {
  review: 'Review request',
  countered: 'View offer',
  handover: 'Hand over',
  out: 'View rental',
  dueToday: 'Take back',
  overdue: 'Take back',
  inspect: 'Check item',
  release: 'Release deposit',
  completed: 'View details',
  declined: 'View details',
  cancelled: 'View details',
  sold: 'View details',
};

/** The amounts the shop collects, keeps and gives back. */
export function ownerMoney(rental: Rental, now = new Date()) {
  const notes = notesOf(rental);
  const rent = rental.rentalCharge + rental.fees;
  const deposit = rental.depositHold;
  const running = ownerStage(rental, now) === 'overdue' ? (rental.lateFeePerDay ?? 0) * daysLate(rental, now) : 0;
  const late = notes.lateFee ?? running;
  const damage = notes.damageFee ?? 0;
  return { rent, deposit, late, damage, refund: Math.max(0, deposit - late - damage) };
}
