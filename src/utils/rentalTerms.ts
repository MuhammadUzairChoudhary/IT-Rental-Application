import type { Listing } from '../types/listing';

const SERVICE_FEE_RATE = 0.1;
const LATE_FEE_RATE = 0.05;

/** The money terms of a new rental request, in paisa. */
export function calculateRentalTerms(listing: Listing, startDate: string, endDate: string, quantity = 1) {
  const ms = new Date(endDate).getTime() - new Date(startDate).getTime();
  // The pickup day and the return day both count, so one day is pickup and return.
  const days = Math.max(1, Math.round(ms / 86400000) + 1);
  const rentalCharge = listing.dailyPrice * days * quantity;
  return {
    rentalCharge,
    fees: Math.round(rentalCharge * SERVICE_FEE_RATE),
    depositHold: listing.depositAmount * quantity,
    lateFeePerDay: Math.round(listing.dailyPrice * LATE_FEE_RATE) * quantity,
  };
}
