/** Where a rental stands from the owner's side, and the money that goes with it. */
import type { Rental } from '../../types/rental';
import { daysBetween, daysLate, notesOf, phaseOf, rentalDays, toDate, type Tone } from '../rentals/view';

export type OwnerStage =
  | 'review'
  | 'countered'
  | 'handover'
  | 'out'
  | 'dueToday'
  | 'overdue'
  | 'extension'
  | 'buy'
  | 'inspect'
  | 'early'
  | 'release'
  | 'completed'
  | 'declined'
  | 'cancelled'
  | 'sold';

const dueOf = (rental: Rental) => toDate(rental.dueDate ?? rental.endDate);

/** Days still left on the booking when the item came back. */
export function daysEarly(rental: Rental): number {
  const back = notesOf(rental).returnedAt;
  return back ? Math.max(0, daysBetween(toDate(back), dueOf(rental))) : 0;
}

export function ownerStage(rental: Rental, now = new Date()): OwnerStage {
  const phase = phaseOf(rental, now);
  const notes = notesOf(rental);
  // Something the renter has asked for while holding the item comes first.
  if (phase === 'out' || phase === 'overdue') {
    if (notes.buyRequested) return 'buy';
    if (notes.extendDays) return 'extension';
  }
  switch (phase) {
    case 'pending':
      return 'review';
    case 'counter':
      return 'countered';
    case 'confirmed':
      return 'handover';
    case 'out':
      return daysBetween(now, dueOf(rental)) === 0 ? 'dueToday' : 'out';
    case 'overdue':
      return 'overdue';
    case 'returned':
      return daysEarly(rental) > 0 ? 'early' : 'inspect';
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
  countered: { label: 'Counter-offer', tone: 'orange' },
  handover: { label: 'Confirmed', tone: 'blue' },
  out: { label: 'Active', tone: 'green' },
  dueToday: { label: 'Due today', tone: 'orange' },
  overdue: { label: 'Overdue', tone: 'red' },
  extension: { label: 'Extension request', tone: 'blue' },
  buy: { label: 'Buy request', tone: 'blue' },
  inspect: { label: 'Returned', tone: 'orange' },
  early: { label: 'Early return', tone: 'orange' },
  release: { label: 'Checked', tone: 'orange' },
  completed: { label: 'Completed', tone: 'green' },
  declined: { label: 'Declined', tone: 'red' },
  cancelled: { label: 'Cancelled', tone: 'grey' },
  sold: { label: 'Sold', tone: 'blue' },
};

/** What the list's main button says. */
export const STAGE_ACTIONS: Record<OwnerStage, string> = {
  review: 'Review request',
  countered: 'View offer',
  handover: 'Enter code',
  out: 'View rental',
  dueToday: 'Mark returned',
  overdue: 'Log return',
  extension: 'Review',
  buy: 'Review',
  inspect: 'Inspect',
  early: 'Inspect',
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
  const running = phaseOf(rental, now) === 'overdue' ? (rental.lateFeePerDay ?? 0) * daysLate(rental, now) : 0;
  const late = notes.lateFee ?? running;
  const damage = notes.damageFee ?? 0;
  return { rent, deposit, late, damage, refund: Math.max(0, deposit - late - damage) };
}

/** What the extra days of an extension cost, at the rate already agreed. */
export const extensionCost = (rental: Rental, extraDays: number) =>
  Math.round(rental.rentalCharge / rentalDays(rental)) * extraDays;

/** "17:00 - 20:00" -> the start "5:00 PM" or the end "8:00 PM"; null without a time. */
export function clockOf(window: string | null | undefined, which: 'start' | 'end'): string | null {
  const times = window?.match(/\d{1,2}:\d{2}/g);
  const time = times?.[which === 'start' ? 0 : times.length - 1];
  if (!time) return null;
  const [hour, minute] = time.split(':').map(Number) as [number, number];
  return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}
