/** What each rental shows on the Rentals tab and its details screen (Figma "08 Final"). */
import type { Rental, RentalStatus } from '../../types/rental';

export type RentalTab = 'active' | 'requests' | 'past';
export type Tone = 'green' | 'blue' | 'orange' | 'red' | 'grey';

export type Phase =
  | 'pending'
  | 'counter'
  | 'confirmed'
  | 'out'
  | 'overdue'
  | 'returned'
  | 'checked'
  | 'completed'
  | 'declined'
  | 'cancelled'
  | 'bought';

/** Extra facts about a request that have no column of their own. */
export interface RentalNotes {
  declinedByShop?: boolean;
  declineReason?: string;
  counterOfferPerDay?: number;
  /** Set by the shop when the item comes back and is checked. */
  lateFee?: number;
  damageFee?: number;
  damageNote?: string;
  returnedAt?: string;
  /** Asked by the renter while they hold the item. */
  buyRequested?: boolean;
  extendDays?: number;
  cancelReason?: string;
  damagePhotos?: string[];
  refundMethod?: string;
}

export const notesOf = (rental: Rental): RentalNotes => (rental.acceptedTermsSnapshot ?? {}) as RentalNotes;

export function rentalTab(status: RentalStatus): RentalTab {
  if (status === 'request_sent') return 'requests';
  if (status === 'completed' || status === 'cancelled' || status === 'converted_to_purchase') return 'past';
  return 'active';
}

/** A plain date is read as a day on this phone's calendar, not midnight UTC. */
export function toDate(value: string): Date {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function shortDate(value: string): string {
  const date = toDate(value);
  return `${MONTHS[date.getMonth()]} ${date.getDate()}`;
}

export const dateRange = (rental: Rental) => `${shortDate(rental.startDate)} → ${shortDate(rental.endDate)}`;

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to) - startOfDay(from)) / 86400000);
}

/** The days charged for, counted the way the price is. */
export const rentalDays = (rental: Rental) =>
  Math.max(1, daysBetween(toDate(rental.startDate), toDate(rental.endDate)) + 1);

export const daysLate = (rental: Rental, now = new Date()) =>
  Math.max(0, daysBetween(toDate(rental.dueDate ?? rental.endDate), now));

export function phaseOf(rental: Rental, now = new Date()): Phase {
  switch (rental.status) {
    case 'request_sent':
      return notesOf(rental).counterOfferPerDay ? 'counter' : 'pending';
    case 'confirmed':
      return 'confirmed';
    case 'picked_up':
    case 'active':
      return daysLate(rental, now) > 0 ? 'overdue' : 'out';
    case 'overdue':
      return 'overdue';
    case 'returned':
      return 'returned';
    case 'checked':
      return 'checked';
    case 'completed':
      return 'completed';
    case 'cancelled':
      return notesOf(rental).declinedByShop ? 'declined' : 'cancelled';
    case 'converted_to_purchase':
      return 'bought';
  }
}

export function chipOf(rental: Rental, now = new Date()): { label: string; tone: Tone } {
  switch (phaseOf(rental, now)) {
    case 'pending':
      return { label: 'Pending', tone: 'blue' };
    case 'counter':
      return { label: 'Counter-offer', tone: 'orange' };
    case 'confirmed': {
      const wait = daysBetween(now, toDate(rental.startDate));
      if (wait > 0) return { label: 'Confirmed', tone: 'blue' };
      return { label: wait === 0 ? 'Pickup today' : 'Pickup due', tone: 'blue' };
    }
    case 'out': {
      const left = daysBetween(now, toDate(rental.dueDate ?? rental.endDate));
      const label = left === 0 ? 'Due today' : left === 1 ? 'Due tomorrow' : `Due in ${left} days`;
      return { label, tone: 'green' };
    }
    case 'overdue': {
      const late = daysLate(rental, now);
      return { label: late ? `Overdue · ${late} day${late === 1 ? '' : 's'}` : 'Overdue', tone: 'orange' };
    }
    case 'returned':
      return { label: 'Returned', tone: 'blue' };
    case 'checked':
      return { label: 'Checked', tone: 'green' };
    case 'completed':
      return { label: 'Completed', tone: 'green' };
    case 'declined':
      return { label: 'Declined', tone: 'red' };
    case 'cancelled':
      return { label: 'Cancelled', tone: 'grey' };
    case 'bought':
      return { label: 'Bought', tone: 'blue' };
  }
}

/** The price offered with the request, which the shop reads in the request note. */
/** " · 3 units", or nothing for the usual single one. */
export const unitsNote = (rental: Rental) => ((rental.quantity ?? 1) > 1 ? ` · ${rental.quantity} units` : '');

export function offerPerDay(rental: Rental): number | null {
  const found = /Price offer: Rs\.? ?([\d,]+)/.exec(rental.intendedUse ?? '');
  if (found) return Number(found[1]!.replace(/,/g, '')) * 100;
  return rental.listing?.dailyPrice ?? null;
}

/** The number a renter reads out at the counter. Always the same for one rental. */
export function pickupCode(rental: Rental): string {
  let hash = 0;
  for (const char of rental.id) hash = (hash * 31 + char.charCodeAt(0)) % 9000;
  return String(1000 + hash);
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

/** A plain date this many days later, as the database keeps it. */
export function addDays(value: string, days: number): string {
  const date = toDate(value);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** The reference printed on a rental's agreement. */
export const agreementNumber = (rental: Rental) => `RIT-${pickupCode(rental)}`;

/** "Just now", "2h ago", then the date. */
export function ago(value: string, now = new Date()): string {
  const hours = Math.floor((now.getTime() - new Date(value).getTime()) / 3_600_000);
  if (hours < 1) return 'Just now';
  return hours < 24 ? `${hours}h ago` : shortDate(value);
}
