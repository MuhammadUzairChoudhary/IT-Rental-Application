import type { Listing } from '../types/listing';

const SERVICE_FEE_RATE = 0.1;
const LATE_FEE_RATE = 0.05;

/** The money terms of a new rental request, in paisa. */
export function calculateRentalTerms(listing: Listing, startDate: string, endDate: string) {
  const ms = new Date(endDate).getTime() - new Date(startDate).getTime();
  const days = Math.max(1, Math.ceil(ms / 86400000));
  const rentalCharge = listing.dailyPrice * days;
  return {
    rentalCharge,
    fees: Math.round(rentalCharge * SERVICE_FEE_RATE),
    depositHold: listing.depositAmount,
    lateFeePerDay: Math.round(listing.dailyPrice * LATE_FEE_RATE),
  };
}
